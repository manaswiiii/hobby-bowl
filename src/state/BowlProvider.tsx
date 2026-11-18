"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createBowlData, hobbyInfoFor, newId, rebuildChits, resolveHobbies, resolveHobbiesDetailed, type Rejected } from "@/domain/createBowl";
import { afterDone, afterDraw, afterPutBack, canDraw, canPutBack, drawChit, type Filter } from "@/domain/draw";
import type { HobbyInfo } from "@/domain/guide";
import type { HobbyLevel } from "@/domain/level";
import type { CategoryId, DoneEntry, UserChit, UserData, UserHobby } from "@/domain/schemas";
import { getUserRepo, library } from "@/repos";
import type { LibraryRepo, UserRepo } from "@/repos/types";

type Status = "loading" | "empty" | "ready";

export type BowlApi = {
  status: Status;
  data: UserData | null;
  info: Record<string, HobbyInfo>;
  current: UserChit | null;
  /** Start a new bowl from typed hobby names. If any are rejected, nothing is created. */
  create(inputs: string[], levels?: (HobbyLevel | undefined)[]): Promise<{ rejected: Rejected[] }>;
  addHobbies(inputs: string[], levels?: (HobbyLevel | undefined)[]): Promise<{ rejected: Rejected[] }>;
  /** Change one hobby's level; its chits are rebuilt to match. */
  setHobbyLevel(key: string, level: HobbyLevel | undefined): Promise<void>;
  removeHobby(key: string): Promise<void>;
  toggleFocus(key: string): Promise<void>;
  draw(filter: Filter): UserChit | null;
  putBack(filter: Filter): UserChit | null;
  markDone(): DoneEntry | null;
  addNote(entryId: string, note: string): void;
  removeChit(id: string): void;
  restoreRemoved(): void;
  editChit(id: string, patch: { text?: string; category?: CategoryId }): void;
  addCustomChit(input: { text: string; category: CategoryId; hobbyKey?: string; label?: string }): void;
  clearDone(): void;
  resetAll(): Promise<void>;
};

const Ctx = createContext<BowlApi | null>(null);

export function BowlProvider({
  children,
  repo: repoProp,
  lib = library,
  seedHobbies,
}: {
  children: ReactNode;
  /** Defaults to the browser's local bowl. The landing demo passes a MemoryUserRepo. */
  repo?: UserRepo;
  lib?: LibraryRepo;
  /** If set and the repo is empty, create a bowl from these (used by the demo). */
  seedHobbies?: string[];
}) {
  const [repo] = useState<UserRepo>(() => repoProp ?? getUserRepo());
  const [status, setStatus] = useState<Status>("loading");
  const [data, setData] = useState<UserData | null>(null);
  const [info, setInfo] = useState<Record<string, HobbyInfo>>({});
  const dataRef = useRef<UserData | null>(null);

  const commit = useCallback((next: UserData | null) => {
    dataRef.current = next;
    setData(next);
    setStatus(next ? "ready" : "empty");
  }, []);

  const loadFromRepo = useCallback(async () => {
    let d = await repo.load();
    if (!d && seedHobbies) {
      d = await createBowlData(await resolveHobbies(seedHobbies, lib), lib);
      await repo.create(d);
    }
    return { d, info: d ? await hobbyInfoFor(d.profile, lib) : {} };
  }, [repo, lib, seedHobbies]);

  useEffect(() => {
    let live = true;
    const apply = ({ d, info }: Awaited<ReturnType<typeof loadFromRepo>>) => {
      if (!live) return;
      setInfo(info);
      commit(d);
    };
    loadFromRepo().then(apply, (e) => console.error("Hobby Bowl: failed to load", e));
    const unsub = repo.subscribe?.(() => void loadFromRepo().then(apply));
    return () => {
      live = false;
      unsub?.();
    };
  }, [repo, loadFromRepo, commit]);

  const need = () => {
    const d = dataRef.current;
    if (!d) throw new Error("Bowl not loaded");
    return d;
  };

  const setChits = useCallback(
    (fn: (chits: UserChit[]) => UserChit[], sessionFix?: (d: UserData) => UserData["session"]) => {
      const d = need();
      const chits = fn(d.chits);
      const next = { ...d, chits };
      if (sessionFix) next.session = sessionFix(next);
      commit(next);
      void repo.saveChits(chits);
      if (sessionFix) void repo.saveSession(next.session);
    },
    [commit, repo],
  );

  const changeHobbies = useCallback(
    async (hobbies: UserHobby[]) => {
      const d = need();
      // Every rebuild uses the current library, so stamp its revision.
      const profile = { ...d.profile, hobbies, libraryRevision: lib.revision() };
      const [chits, newInfo] = await Promise.all([rebuildChits(profile, d.chits, lib), hobbyInfoFor(profile, lib)]);
      const live = new Set(chits.filter((c) => !c.removed).map((c) => c.id));
      const session = d.session.currentId && !live.has(d.session.currentId) ? { ...d.session, currentId: null } : d.session;
      setInfo(newInfo);
      commit({ ...d, profile, chits, session });
      await repo.saveProfile(profile);
      await repo.saveChits(chits);
      if (session !== d.session) await repo.saveSession(session);
    },
    [commit, lib, repo],
  );

  // Background maintenance, once per visit:
  // 1. Library changed since this bowl was built (new or retagged chits) → rebuild it.
  //    Removals, edits, custom chits and levels are kept by mergeBowl.
  // 2. Hobbies that only got the starter set (API was down, limited, or pre-M2)
  //    get upgraded to real chits, a few per visit.
  const maintained = useRef(false);
  useEffect(() => {
    const d = dataRef.current;
    if (status !== "ready" || !d || maintained.current || seedHobbies) return;
    maintained.current = true;
    const stale = d.profile.libraryRevision !== lib.revision();
    const todo = d.profile.hobbies.filter((h) => h.source === "fallback").slice(0, 3);
    if (!todo.length) {
      if (stale) void changeHobbies(d.profile.hobbies);
      return;
    }
    void (async () => {
      const swaps = new Map<string, { key: string; name: string; source: UserHobby["source"] }>();
      for (const h of todo) {
        const m = await lib.resolve(h.name);
        if (m && (m.kind === "generated" || m.kind === "library")) swaps.set(h.key, { key: m.key, name: m.name, source: m.kind });
      }
      if (!dataRef.current) return;
      if (!swaps.size) {
        if (stale) await changeHobbies(dataRef.current.profile.hobbies);
        return;
      }
      const cur = dataRef.current;
      const hobbies: UserHobby[] = [];
      for (const h of cur.profile.hobbies) {
        const s = swaps.get(h.key);
        const next = s ? { ...h, ...s } : h;
        if (!hobbies.some((x) => x.key === next.key)) hobbies.push(next);
      }
      // Starter-set chits for upgraded hobbies go away (incl. removed ones); custom chits follow the new key.
      const chits = cur.chits
        .filter((c) => !(c.origin === "fallback" && c.hobbyKeys.some((k) => swaps.has(k))))
        .map((c) => (c.hobbyKeys.some((k) => swaps.has(k)) ? { ...c, hobbyKeys: c.hobbyKeys.map((k) => swaps.get(k)?.key ?? k), guideKeys: c.guideKeys.map((k) => swaps.get(k)?.key ?? k) } : c));
      dataRef.current = { ...cur, chits };
      await changeHobbies(hobbies);
    })();
  }, [status, lib, seedHobbies, changeHobbies]);

  const api = useMemo<BowlApi>(() => {
    const current = data?.session.currentId ? (data.chits.find((c) => c.id === data.session.currentId && !c.removed) ?? null) : null;

    const doDraw = (filter: Filter, base: UserData): UserChit | null => {
      const chit = drawChit({
        chits: base.chits,
        filter,
        lastId: base.session.lastId,
        done: base.done,
        focusKeys: base.profile.hobbies.filter((h) => h.focus).map((h) => h.key),
      });
      if (!chit) return null;
      const session = afterDraw(base.session, chit);
      commit({ ...base, session });
      void repo.saveSession(session);
      return chit;
    };

    return {
      status,
      data,
      info,
      current,

      async create(inputs, levels) {
        const { hobbies, rejected } = await resolveHobbiesDetailed(inputs, lib, [], levels);
        if (rejected.length || !hobbies.length) return { rejected };
        const d = await createBowlData(hobbies, lib);
        await repo.create(d);
        setInfo(await hobbyInfoFor(d.profile, lib));
        commit(d);
        return { rejected };
      },
      async addHobbies(inputs, levels) {
        const { hobbies, rejected } = await resolveHobbiesDetailed(inputs, lib, need().profile.hobbies, levels);
        if (hobbies.length !== need().profile.hobbies.length) await changeHobbies(hobbies);
        return { rejected };
      },
      async setHobbyLevel(key, level) {
        await changeHobbies(
          need().profile.hobbies.map((h) => {
            if (h.key !== key) return h;
            const { level: _old, ...rest } = h;
            void _old;
            return level ? { ...rest, level } : rest;
          }),
        );
      },
      async removeHobby(key) {
        await changeHobbies(need().profile.hobbies.filter((h) => h.key !== key));
      },
      async toggleFocus(key) {
        const d = need();
        const profile = { ...d.profile, hobbies: d.profile.hobbies.map((h) => (h.key === key ? { ...h, focus: !h.focus } : h)) };
        commit({ ...d, profile });
        await repo.saveProfile(profile);
      },

      draw(filter) {
        const d = need();
        if (!canDraw(d.session)) return null;
        return doDraw(filter, d);
      },
      putBack(filter) {
        const d = need();
        if (!canPutBack(d.session)) return null;
        return doDraw(filter, { ...d, session: afterPutBack(d.session) });
      },
      markDone() {
        const d = need();
        if (!d.session.currentId) return null;
        const entry: DoneEntry = { id: newId("done"), userChitId: d.session.currentId, doneAt: new Date().toISOString() };
        const session = afterDone(d.session);
        commit({ ...d, done: [...d.done, entry], session });
        void repo.addDone(entry).then(() => repo.saveSession(session));
        return entry;
      },
      addNote(entryId, note) {
        const d = need();
        const entry = d.done.find((e) => e.id === entryId);
        if (!entry) return;
        const updated = { ...entry, note: note.trim() || undefined };
        commit({ ...d, done: d.done.map((e) => (e.id === entryId ? updated : e)) });
        void repo.updateDone(updated);
      },

      removeChit(id) {
        setChits(
          (cs) => cs.map((c) => (c.id === id ? { ...c, removed: true } : c)),
          (n) => (n.session.currentId === id ? { ...n.session, currentId: null } : n.session),
        );
      },
      restoreRemoved() {
        setChits((cs) => cs.map((c) => (c.removed ? { ...c, removed: false } : c)));
      },
      editChit(id, patch) {
        setChits((cs) =>
          cs.map((c) =>
            c.id === id ? { ...c, text: patch.text?.trim() || c.text, category: patch.category ?? c.category, edited: true } : c,
          ),
        );
      },
      addCustomChit({ text, category, hobbyKey, label }) {
        const t = text.trim();
        if (!t) return;
        const chit: UserChit = {
          id: newId("custom"),
          hobbyKeys: hobbyKey ? [hobbyKey] : [],
          guideKeys: hobbyKey ? [hobbyKey] : [],
          category,
          text: t,
          origin: "custom",
          ...(label?.trim() ? { label: label.trim() } : {}),
          createdAt: new Date().toISOString(),
        };
        setChits((cs) => [...cs, chit]);
      },
      clearDone() {
        const d = need();
        commit({ ...d, done: [] });
        void repo.clearDone();
      },
      async resetAll() {
        await repo.reset();
        setInfo({});
        commit(null);
      },
    };
  }, [status, data, info, commit, repo, lib, changeHobbies, setChits]);

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useBowl(): BowlApi {
  const v = useContext(Ctx);
  if (!v) throw new Error("useBowl must be used inside <BowlProvider>");
  return v;
}
