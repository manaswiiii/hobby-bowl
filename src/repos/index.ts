/**
 * Wiring: the one place that picks implementations.
 * M2: swap StaticLibraryRepo → ApiLibraryRepo. M3: pick SupabaseUserRepo when signed in.
 */
import { StaticLibraryRepo } from "./library/static";
import { LocalUserRepo } from "./user/local";

export const library = new StaticLibraryRepo();
export const categories = library.categories();

let userRepo: LocalUserRepo | null = null;
/** Browser-only: the signed-out user's local bowl. */
export function getUserRepo() {
  return (userRepo ??= new LocalUserRepo());
}
