/**
 * Repository interfaces. The UI and domain only depend on these.
 *
 *            M1                      M2                         M3
 * Library    StaticLibraryRepo   →   ApiLibraryRepo (/api/…)    (same, backed by Postgres)
 * User       LocalUserRepo       →   (same)                  →  SupabaseUserRepo
 *
 * Everything is async so network-backed implementations drop in unchanged.
 */
import type { HobbyMatch } from "@/domain/normalize";
import type { Category, CategoryId, ComboChit, DoneEntry, DrawSession, Hobby, UserChit, UserData, UserProfile } from "@/domain/schemas";

export interface LibraryRepo {
  /** Changes whenever the curated library's content changes. */
  revision(): string;
  /** Fixed category metadata (colors, time ranges, nudges). */
  categories(): Record<CategoryId, Category>;
  /** All selectable hobbies, for autocomplete. */
  listHobbies(): Promise<Hobby[]>;
  getHobby(key: string): Promise<Hobby | null>;
  getHobbies(keys: string[]): Promise<Map<string, Hobby>>;
  getCombos(): Promise<ComboChit[]>;
  /** Normalize free text to a hobby. M2: falls back to the LLM on a miss. */
  resolve(input: string): Promise<HobbyMatch | null>;
}

export interface UserRepo {
  /** null = no bowl yet (new visitor). */
  load(): Promise<UserData | null>;
  saveProfile(profile: UserProfile): Promise<void>;
  /** Replace the user's chits. M3 implementation diffs and upserts. */
  saveChits(chits: UserChit[]): Promise<void>;
  addDone(entry: DoneEntry): Promise<void>;
  updateDone(entry: DoneEntry): Promise<void>;
  clearDone(): Promise<void>;
  saveSession(session: DrawSession): Promise<void>;
  /** Create a brand-new bowl. */
  create(data: UserData): Promise<void>;
  /** Delete everything for this user. */
  reset(): Promise<void>;
  /** Notified when data changes elsewhere (another tab; M3: another device). */
  subscribe?(onChange: () => void): () => void;
}
