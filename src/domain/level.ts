/**
 * Per-hobby level personalization.
 * Which chit levels each user level gets ("any" always fits):
 *   beginner     → beginner only            (real first steps, nothing that assumes the basics)
 *   intermediate → everything
 *   expert       → intermediate + advanced  (skips first-steps chits)
 *
 * The beginner rule is strict (SPEC §10: never advanced-only chits; we go further and
 * skip intermediate too). For experts, if filtering would leave a hobby too thin,
 * its chits are kept unfiltered.
 */
import type { LibraryChit } from "./schemas";

export const HOBBY_LEVELS = ["beginner", "intermediate", "expert"] as const;
export type HobbyLevel = (typeof HOBBY_LEVELS)[number];

export const LEVEL_LABELS: Record<HobbyLevel, string> = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  expert: "Expert",
};

const CHIT_RANK = { beginner: 0, intermediate: 1, advanced: 2 } as const;
const USER_RANK: Record<HobbyLevel, number> = { beginner: 0, intermediate: 1, expert: 2 };

/** Below this many chits, a non-beginner filter is skipped for that hobby. */
export const MIN_CHITS_PER_HOBBY = 5;

export function fitsLevel(chitLevel: LibraryChit["level"], userLevel: HobbyLevel | undefined): boolean {
  if (!userLevel || !chitLevel || chitLevel === "any") return true;
  if (userLevel === "beginner") return chitLevel === "beginner";
  return Math.abs(CHIT_RANK[chitLevel] - USER_RANK[userLevel]) <= 1;
}

export function filterByLevel<T extends Pick<LibraryChit, "level">>(chits: T[], userLevel: HobbyLevel | undefined): T[] {
  if (!userLevel) return chits;
  const kept = chits.filter((c) => fitsLevel(c.level, userLevel));
  if (userLevel === "beginner") return kept;
  return kept.length >= Math.min(MIN_CHITS_PER_HOBBY, chits.length) ? kept : chits;
}
