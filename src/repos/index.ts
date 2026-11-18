/**
 * Wiring: the one place that picks implementations.
 * M2: swap StaticLibraryRepo → ApiLibraryRepo. M3: pick SupabaseUserRepo when signed in.
 */
import { ApiLibraryRepo } from "./library/api";
import { StaticLibraryRepo } from "./library/static";
import { LocalUserRepo } from "./user/local";

/** Bundled curated library: sync access for autocomplete and the landing demo. */
export const staticLibrary = new StaticLibraryRepo();
/** M2: curated + AI-generated hobbies via /api/hobbies. */
export const library = new ApiLibraryRepo(staticLibrary);
export const categories = staticLibrary.categories();

let userRepo: LocalUserRepo | null = null;
/** Browser-only: the signed-out user's local bowl. */
export function getUserRepo() {
  return (userRepo ??= new LocalUserRepo());
}
