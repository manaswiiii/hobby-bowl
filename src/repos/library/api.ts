import type { HobbiesResponse, ResolveResponse } from "@/domain/api";
import type { HobbyMatch } from "@/domain/normalize";
import { Hobby } from "@/domain/schemas";
import type { LibraryRepo } from "../types";
import { StaticLibraryRepo } from "./static";

/**
 * M2: curated hobbies from the bundle + AI-generated hobbies from /api/hobbies
 * (Supabase-cached). Falls back gracefully: if the API is down or limited,
 * resolve() returns "unknown" and the bowl uses the starter set.
 */
export class ApiLibraryRepo implements LibraryRepo {
  private generated = new Map<string, Hobby>();

  constructor(
    private base = new StaticLibraryRepo(),
    private endpoint = "/api/hobbies",
  ) {}

  revision() {
    return this.base.revision();
  }
  categories() {
    return this.base.categories();
  }
  listHobbies() {
    return this.base.listHobbies();
  }
  getCombos() {
    return this.base.getCombos();
  }

  async getHobby(key: string) {
    return (await this.getHobbies([key])).get(key) ?? null;
  }

  async getHobbies(keys: string[]) {
    const out = await this.base.getHobbies(keys);
    const missing = keys.filter((k) => !out.has(k) && !this.generated.has(k) && k !== "wildcard");
    if (missing.length) {
      try {
        const res = await fetch(`${this.endpoint}?keys=${encodeURIComponent(missing.join(","))}`);
        if (res.ok) {
          const body = (await res.json()) as HobbiesResponse;
          for (const h of body.hobbies) {
            const p = Hobby.safeParse(h);
            if (p.success) this.generated.set(p.data.key, p.data);
          }
        }
      } catch {
        // offline: generated hobbies we don't have cached simply aren't returned
      }
    }
    for (const k of keys) {
      const g = this.generated.get(k);
      if (g && !out.has(k)) out.set(k, g);
    }
    return out;
  }

  /** Curated match first (instant, free); otherwise ask the server. */
  async resolve(input: string): Promise<HobbyMatch | null> {
    const local = await this.base.resolve(input);
    if (!local || local.kind === "library") return local;
    const unknown = (note: string): HobbyMatch => ({ kind: "unknown", key: local.key, name: local.name, note });
    try {
      const res = await fetch(this.endpoint, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ input }),
      });
      const body = (await res.json()) as ResolveResponse;
      switch (body.kind) {
        case "library": {
          const h = await this.base.getHobby(body.key);
          return h ? { kind: "library", key: h.key, name: h.name, emoji: h.emoji } : unknown("error");
        }
        case "generated": {
          const p = Hobby.safeParse(body.hobby);
          if (!p.success) return unknown("error");
          this.generated.set(p.data.key, p.data);
          return { kind: "generated", key: p.data.key, name: p.data.name, emoji: p.data.emoji };
        }
        case "rejected":
          return { kind: "rejected", key: local.key, name: local.name, reason: body.reason };
        default:
          return unknown(body.reason);
      }
    } catch {
      return unknown("error");
    }
  }
}
