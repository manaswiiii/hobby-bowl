import { UserData, type DoneEntry, type DrawSession, type UserChit, type UserProfile } from "@/domain/schemas";
import type { UserRepo } from "../types";

export const STORAGE_KEY = "hobby-bowl:v1";

/** Older/partial shapes get upgraded here as the schema evolves. */
function migrate(raw: unknown): unknown {
  return raw;
}

/**
 * Keeps an in-memory copy of the user's data and mirrors it to a storage backend.
 * Default backend is localStorage; MemoryUserRepo uses a plain object (demo bowl, tests).
 */
export class LocalUserRepo implements UserRepo {
  private data: UserData | null = null;
  private loaded = false;

  constructor(
    private storage: Pick<Storage, "getItem" | "setItem" | "removeItem"> | null = typeof window !== "undefined"
      ? safeLocalStorage()
      : null,
    private key = STORAGE_KEY,
  ) {}

  async load() {
    if (this.loaded) return this.data && structuredClone(this.data);
    this.loaded = true;
    const raw = this.storage?.getItem(this.key);
    if (!raw) return (this.data = null);
    try {
      const parsed = UserData.safeParse(migrate(JSON.parse(raw)));
      if (parsed.success) {
        this.data = parsed.data;
        return structuredClone(this.data);
      }
      console.warn("Hobby Bowl: stored data failed validation", parsed.error);
    } catch (e) {
      console.warn("Hobby Bowl: stored data unreadable", e);
    }
    // Keep a copy so nothing is silently lost, then start fresh.
    this.storage?.setItem(`${this.key}:corrupt:${Date.now()}`, raw);
    return (this.data = null);
  }

  private write() {
    if (!this.data) return;
    try {
      this.storage?.setItem(this.key, JSON.stringify(this.data));
    } catch (e) {
      console.warn("Hobby Bowl: could not save", e);
    }
  }

  private need(): UserData {
    if (!this.data) throw new Error("No bowl yet");
    return this.data;
  }

  async create(data: UserData) {
    this.data = UserData.parse(data);
    this.loaded = true;
    this.write();
  }
  async saveProfile(profile: UserProfile) {
    this.need().profile = profile;
    this.write();
  }
  async saveChits(chits: UserChit[]) {
    this.need().chits = chits;
    this.write();
  }
  async addDone(entry: DoneEntry) {
    const d = this.need();
    d.done = [...d.done, entry];
    this.write();
  }
  async updateDone(entry: DoneEntry) {
    const d = this.need();
    d.done = d.done.map((e) => (e.id === entry.id ? entry : e));
    this.write();
  }
  async clearDone() {
    this.need().done = [];
    this.write();
  }
  async saveSession(session: DrawSession) {
    this.need().session = session;
    this.write();
  }
  async reset() {
    this.data = null;
    this.storage?.removeItem(this.key);
  }

  subscribe(onChange: () => void) {
    if (typeof window === "undefined") return () => {};
    const handler = (e: StorageEvent) => {
      if (e.key !== this.key) return;
      this.loaded = false; // re-read on next load()
      onChange();
    };
    window.addEventListener("storage", handler);
    return () => window.removeEventListener("storage", handler);
  }
}

function safeLocalStorage(): Storage | null {
  try {
    const s = window.localStorage;
    s.getItem("__probe__");
    return s;
  } catch {
    return null; // private mode / blocked storage: app still works for the session
  }
}

/** In-memory repo for the landing-page demo and tests. */
export class MemoryUserRepo extends LocalUserRepo {
  constructor() {
    const mem = new Map<string, string>();
    super({
      getItem: (k) => mem.get(k) ?? null,
      setItem: (k, v) => void mem.set(k, v),
      removeItem: (k) => void mem.delete(k),
    });
  }
  subscribe() {
    return () => {};
  }
}
