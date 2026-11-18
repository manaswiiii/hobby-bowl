/**
 * Building a user's bowl = running a list of ChitSources over their profile,
 * then merging the result into the chits they already have.
 *
 * M1 sources: library, fallback, combo, wildcard.
 * M2 adds generated / combo-generation / local sources without changing callers.
 */
import type { LibraryRepo } from "@/repos/types";
import { fallbackChits } from "./fallback";
import type { LibraryChit, UserChit, UserProfile } from "./schemas";

export type BuildContext = {
  profile: UserProfile;
  library: LibraryRepo;
  now: string;
};

export interface ChitSource {
  id: string;
  chitsFor(ctx: BuildContext): Promise<UserChit[]>;
}

const toUserChit = (
  c: LibraryChit,
  id: string,
  hobbyKeys: string[],
  origin: UserChit["origin"],
  now: string,
  guideKeys = hobbyKeys,
): UserChit => ({
  id,
  hobbyKeys,
  category: c.category,
  text: c.text,
  guideKeys,
  origin,
  sourceId: c.id,
  createdAt: now,
});

/**
 * Chits from the shared library: curated hobbies (plus hobbies they `include`)
 * and AI-generated ones (M2). A generated hobby we can't fetch right now yields
 * nothing here; fallbackSource covers it.
 */
export const librarySource: ChitSource = {
  id: "library",
  async chitsFor({ profile, library, now }) {
    const keys = profile.hobbies.filter((h) => h.source !== "fallback").map((h) => h.key);
    const hobbies = await library.getHobbies(keys);
    const out: UserChit[] = [];
    for (const key of keys) {
      const h = hobbies.get(key);
      if (!h) continue;
      const origin = h.source === "generated" ? "generated" : "library";
      for (const c of h.chits) out.push(toUserChit(c, `${origin === "generated" ? "gen" : "lib"}:${c.id}`, [key], origin, now));
      if (h.includes?.length) {
        const extra = await library.getHobbies(h.includes);
        for (const inc of extra.values()) {
          // Credited to the user's hobby (e.g. Japanese), guide from the included one.
          for (const c of inc.chits) out.push(toUserChit(c, `lib:${c.id}`, [key], "library", now, [inc.key]));
        }
      }
    }
    return out;
  },
};

/** Placeholder set for hobbies the library doesn't know yet (M2 swaps in generation). */
export const fallbackSource: ChitSource = {
  id: "fallback",
  async chitsFor({ profile, now }) {
    return profile.hobbies
      .filter((h) => h.source === "fallback")
      .flatMap((h) => fallbackChits(h.name).map((c) => toUserChit(c, `fb:${h.key}:${c.id}`, [h.key], "fallback", now)));
  },
};

/** Library combos whose hobbies the user has all of. */
export const comboSource: ChitSource = {
  id: "combo",
  async chitsFor({ profile, library, now }) {
    // Which user hobby "owns" each key: itself, or the hobby that includes it
    // (a user with "japanese" covers combos that mention "languages").
    const owner = new Map<string, string>();
    const libKeys = profile.hobbies.filter((h) => h.source === "library").map((h) => h.key);
    for (const h of (await library.getHobbies(libKeys)).values()) {
      h.includes?.forEach((k) => owner.has(k) || owner.set(k, h.key));
    }
    for (const h of profile.hobbies) owner.set(h.key, h.key);
    const combos = await library.getCombos();
    return combos
      .filter((c) => c.hobbyKeys.every((k) => owner.has(k)))
      .map((c) => {
        const own = [...new Set(c.hobbyKeys.map((k) => owner.get(k)!))];
        return toUserChit(c, `combo:${c.id}`, own, "combo", now, c.hobbyKeys);
      });
  },
};

/** Shared wildcard chits, added to every bowl. */
export const wildcardSource: ChitSource = {
  id: "wildcard",
  async chitsFor({ library, now }) {
    const w = await library.getHobby("wildcard");
    return (w?.chits ?? []).map((c) => toUserChit(c, `wild:${c.id}`, [], "wildcard", now, ["wildcard"]));
  },
};

export const M1_SOURCES: ChitSource[] = [librarySource, fallbackSource, comboSource, wildcardSource];

export async function buildDesiredChits(ctx: BuildContext, sources: ChitSource[] = M1_SOURCES): Promise<UserChit[]> {
  const lists = await Promise.all(sources.map((s) => s.chitsFor(ctx)));
  const seen = new Map<string, UserChit>();
  for (const c of lists.flat()) if (!seen.has(c.id)) seen.set(c.id, c);
  return [...seen.values()];
}

/**
 * Merge freshly built chits into the user's existing bowl.
 * - Existing chits keep their user edits and `removed` flag (removed stays removed).
 * - New desired chits are added.
 * - Built chits no longer desired (hobby removed) are dropped, unless they are
 *   tombstones (removed) — those are kept so re-adding the hobby doesn't revive them.
 * - Custom chits are always kept.
 */
export function mergeBowl(existing: UserChit[], desired: UserChit[], keepHobbyKeys: ReadonlySet<string> = new Set()): UserChit[] {
  const want = new Map(desired.map((c) => [c.id, c]));
  const out: UserChit[] = [];
  const kept = new Set<string>();
  for (const c of existing) {
    const d = want.get(c.id);
    if (c.origin === "custom" || (!d && c.hobbyKeys.some((k) => keepHobbyKeys.has(k)))) {
      // custom chits always stay; so do chits of hobbies we couldn't load right now
      out.push(c);
    } else if (d) {
      // Refresh non-user fields (hobby attribution, guides) but keep edits/removal.
      out.push({
        ...d,
        text: c.edited ? c.text : d.text,
        category: c.edited ? c.category : d.category,
        edited: c.edited,
        removed: c.removed,
        createdAt: c.createdAt,
      });
    } else if (c.removed) {
      out.push(c);
    }
    kept.add(c.id);
  }
  for (const d of desired) if (!kept.has(d.id)) out.push(d);
  return out;
}

export const activeChits = (chits: UserChit[]) => chits.filter((c) => !c.removed);
