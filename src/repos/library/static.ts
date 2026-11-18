import libraryJson from "@/data/library.json";
import { matchHobby } from "@/domain/normalize";
import { Library, type Hobby } from "@/domain/schemas";
import type { LibraryRepo } from "../types";

/** M1: the curated starter library, bundled with the app. */
export class StaticLibraryRepo implements LibraryRepo {
  private lib: Library;
  private byKey: Map<string, Hobby>;
  private selectable: Hobby[];

  constructor(data: unknown = libraryJson) {
    this.lib = Library.parse(data);
    this.byKey = new Map(this.lib.hobbies.map((h) => [h.key, h]));
    this.selectable = this.lib.hobbies.filter((h) => !h.hidden);
  }

  revision() {
    return this.lib.revision ?? String(this.lib.version);
  }
  categories() {
    return this.lib.categories;
  }
  async listHobbies() {
    return this.selectable;
  }
  async getHobby(key: string) {
    return this.byKey.get(key) ?? null;
  }
  async getHobbies(keys: string[]) {
    const out = new Map<string, Hobby>();
    for (const k of keys) {
      const h = this.byKey.get(k);
      if (h) out.set(k, h);
    }
    return out;
  }
  async getCombos() {
    return this.lib.combos;
  }
  async resolve(input: string) {
    return matchHobby(input, this.selectable);
  }
  /** Sync access for places that need it before hydration (e.g. landing page). */
  get raw() {
    return this.lib;
  }
}
