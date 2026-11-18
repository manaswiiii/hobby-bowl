"use client";

import type { RealtimeChannel, SupabaseClient } from "@supabase/supabase-js";
import { DoneEntry, DrawSession, UserChit, UserData, UserProfile } from "@/domain/schemas";
import { z } from "zod";
import type { UserRepo } from "../types";
import { LocalUserRepo } from "./local";

/** What's stored in bowls.data (done entries live in their own table). */
const BowlDoc = z.object({
  schemaVersion: z.literal(1),
  profile: UserProfile,
  chits: z.array(UserChit),
  session: DrawSession,
  /** Which device wrote this version, so we can ignore our own realtime echoes. */
  writer: z.string().optional(),
});
type BowlDoc = z.infer<typeof BowlDoc>;

type DoneRow = { id: string; user_chit_id: string; done_at: string; note: string | null };
const toEntry = (r: DoneRow): DoneEntry => ({ id: r.id, userChitId: r.user_chit_id, doneAt: r.done_at, ...(r.note ? { note: r.note } : {}) });

const SAVE_DEBOUNCE_MS = 400;

/**
 * M3: a signed-in user's bowl in Supabase (RLS: own rows only), with a local
 * cache per user so it opens instantly and survives being offline.
 * Writes go to the cache immediately and to Supabase shortly after; failed
 * writes are retried on the next change or when the browser comes back online.
 */
export class SupabaseUserRepo implements UserRepo {
  private data: UserData | null = null;
  private cache: LocalUserRepo;
  private writer = Math.random().toString(36).slice(2, 10);
  private saveTimer: ReturnType<typeof setTimeout> | undefined;
  private dirtyBowl = false;
  private pendingDone: DoneEntry[] = [];
  private knownDone = new Set<string>();

  constructor(
    private sb: SupabaseClient,
    readonly userId: string,
  ) {
    this.cache = new LocalUserRepo(undefined, `hobby-bowl:v1:user:${userId}`);
    if (typeof window !== "undefined") window.addEventListener("online", () => void this.flush());
  }

  async load(): Promise<UserData | null> {
    // Don't let a reload overwrite changes that haven't reached the server yet.
    if (this.dirtyBowl || this.pendingDone.length) await this.flush();
    try {
      const [bowl, done] = await Promise.all([
        this.sb.from("bowls").select("data").eq("user_id", this.userId).maybeSingle<{ data: unknown }>(),
        this.sb.from("done_entries").select("id,user_chit_id,done_at,note").eq("user_id", this.userId).order("done_at"),
      ]);
      if (bowl.error) throw bowl.error;
      if (done.error) throw done.error;
      if (!bowl.data) {
        this.data = null;
        return null;
      }
      const doc = BowlDoc.parse(bowl.data.data);
      const entries = (done.data as DoneRow[]).map(toEntry);
      entries.forEach((e) => this.knownDone.add(e.id));
      this.data = { schemaVersion: 1, profile: doc.profile, chits: doc.chits, session: doc.session, done: entries };
      await this.cache.create(this.data);
      return structuredClone(this.data);
    } catch (e) {
      console.warn("Hobby Bowl: couldn't reach your account, using this device's copy", e);
      this.data = await this.cache.load();
      return this.data && structuredClone(this.data);
    }
  }

  private doc(): BowlDoc {
    const d = this.need();
    return { schemaVersion: 1, profile: d.profile, chits: d.chits, session: d.session, writer: this.writer };
  }

  private need(): UserData {
    if (!this.data) throw new Error("No bowl yet");
    return this.data;
  }

  /** Coalesce the several saves one user action makes into one write. */
  private queueBowlSave() {
    this.dirtyBowl = true;
    void this.cache.create(this.need());
    clearTimeout(this.saveTimer);
    this.saveTimer = setTimeout(() => void this.flush(), SAVE_DEBOUNCE_MS);
  }

  async flush() {
    if (this.dirtyBowl && this.data) {
      const { error } = await this.sb.from("bowls").upsert({ user_id: this.userId, data: this.doc(), updated_at: new Date().toISOString() });
      if (!error) this.dirtyBowl = false;
      else console.warn("Hobby Bowl: sync failed, will retry", error.message);
    }
    if (this.pendingDone.length) {
      const batch = this.pendingDone;
      const { error } = await this.sb.from("done_entries").upsert(
        batch.map((e) => ({ user_id: this.userId, id: e.id, user_chit_id: e.userChitId, done_at: e.doneAt, note: e.note ?? null })),
      );
      if (!error) this.pendingDone = this.pendingDone.filter((e) => !batch.includes(e));
    }
  }

  async create(data: UserData) {
    this.data = UserData.parse(data);
    data.done.forEach((e) => this.knownDone.add(e.id));
    this.pendingDone.push(...data.done);
    this.dirtyBowl = true;
    await this.cache.create(this.data);
    await this.flush();
  }
  async saveProfile(profile: UserProfile) {
    this.need().profile = profile;
    this.queueBowlSave();
  }
  async saveChits(chits: UserChit[]) {
    this.need().chits = chits;
    this.queueBowlSave();
  }
  async saveSession(session: DrawSession) {
    this.need().session = session;
    this.queueBowlSave();
  }
  async addDone(entry: DoneEntry) {
    const d = this.need();
    d.done = [...d.done, entry];
    this.knownDone.add(entry.id);
    this.pendingDone.push(entry);
    await this.cache.create(d);
    await this.flush();
  }
  async updateDone(entry: DoneEntry) {
    const d = this.need();
    d.done = d.done.map((e) => (e.id === entry.id ? entry : e));
    this.pendingDone.push(entry);
    await this.cache.create(d);
    await this.flush();
  }
  async clearDone() {
    const d = this.need();
    d.done = [];
    await this.cache.create(d);
    await this.sb.from("done_entries").delete().eq("user_id", this.userId);
  }
  /** Signing out / start over: removes this account's bowl and the device cache. */
  async reset() {
    this.data = null;
    await this.cache.reset();
    await this.sb.from("done_entries").delete().eq("user_id", this.userId);
    await this.sb.from("bowls").delete().eq("user_id", this.userId);
  }

  /** Forget the bowl on this device only (used on sign-out). */
  async forgetDevice() {
    clearTimeout(this.saveTimer);
    await this.flush();
    await this.cache.reset();
  }

  subscribe(onChange: () => void) {
    const channel: RealtimeChannel = this.sb
      .channel(`bowl-${this.userId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "bowls", filter: `user_id=eq.${this.userId}` }, (p) => {
        const writer = (p.new as { data?: { writer?: string } } | null)?.data?.writer;
        if (writer && writer === this.writer) return; // our own write
        onChange();
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "done_entries", filter: `user_id=eq.${this.userId}` }, (p) => {
        const id = (p.new as { id?: string } | null)?.id;
        if (p.eventType !== "DELETE" && id && this.knownDone.has(id)) return; // already have it
        onChange();
      })
      .subscribe();
    return () => void this.sb.removeChannel(channel);
  }
}
