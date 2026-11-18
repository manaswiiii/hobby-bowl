/**
 * Orchestration shared by the app and tests: create a bowl from hobby inputs,
 * add/remove hobbies, and look up hobby info for guides.
 */
import type { LibraryRepo } from "@/repos/types";
import { buildDesiredChits, mergeBowl, type ChitSource, M1_SOURCES } from "./buildBowl";
import { NEW_SESSION } from "./draw";
import { fallbackGuide } from "./fallback";
import type { HobbyInfo } from "./guide";
import type { HobbyLevel } from "./level";
import type { UserChit, UserData, UserHobby, UserProfile } from "./schemas";

export const newId = (prefix: string) =>
  `${prefix}:${typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : Math.random().toString(36).slice(2)}`;

export type Rejected = { input: string; reason: string };

/** Resolve typed hobby names (in parallel) into UserHobby entries, deduped by key. */
export async function resolveHobbiesDetailed(
  inputs: string[],
  library: LibraryRepo,
  existing: UserHobby[] = [],
  /** Optional level per input, same order as `inputs`. */
  levels: (HobbyLevel | undefined)[] = [],
): Promise<{ hobbies: UserHobby[]; rejected: Rejected[] }> {
  const matches = await Promise.all(inputs.map((i) => library.resolve(i)));
  const hobbies = [...existing];
  const rejected: Rejected[] = [];
  matches.forEach((m, i) => {
    if (!m) return;
    if (m.kind === "rejected") return void rejected.push({ input: inputs[i], reason: m.reason });
    if (hobbies.some((h) => h.key === m.key)) return;
    const source = m.kind === "library" ? "library" : m.kind === "generated" ? "generated" : "fallback";
    hobbies.push({ key: m.key, name: m.name, source, ...(levels[i] ? { level: levels[i] } : {}) });
  });
  return { hobbies, rejected };
}

export async function resolveHobbies(inputs: string[], library: LibraryRepo, existing: UserHobby[] = []): Promise<UserHobby[]> {
  return (await resolveHobbiesDetailed(inputs, library, existing)).hobbies;
}

export function newProfile(hobbies: UserHobby[], now: string): UserProfile {
  return {
    id: newId("user"),
    hobbies,
    dailyHabits: [],
    budget: "some",
    social: "either",
    freeTime: { weekday: "", weekend: "" },
    createdAt: now,
  };
}

export async function createBowlData(
  hobbies: UserHobby[],
  library: LibraryRepo,
  now = new Date().toISOString(),
  sources: ChitSource[] = M1_SOURCES,
): Promise<UserData> {
  const profile = { ...newProfile(hobbies, now), libraryRevision: library.revision() };
  const chits = await buildDesiredChits({ profile, library, now }, sources);
  return { schemaVersion: 1, profile, chits, done: [], session: NEW_SESSION };
}

/** Rebuild after the hobby list changes, keeping edits, removals and custom chits. */
export async function rebuildChits(
  profile: UserProfile,
  existing: UserChit[],
  library: LibraryRepo,
  now = new Date().toISOString(),
  sources: ChitSource[] = M1_SOURCES,
): Promise<UserChit[]> {
  const desired = await buildDesiredChits({ profile, library, now }, sources);
  // A generated hobby we can't fetch (offline, API down) keeps the chits it already has.
  const genKeys = profile.hobbies.filter((h) => h.source === "generated").map((h) => h.key);
  const loaded = await library.getHobbies(genKeys);
  const unavailable = new Set(genKeys.filter((k) => !loaded.has(k)));
  return mergeBowl(existing, desired, unavailable);
}

/** Guide + display info for every hobby a user's chits can reference. */
export async function hobbyInfoFor(profile: UserProfile, library: LibraryRepo): Promise<Record<string, HobbyInfo>> {
  const info: Record<string, HobbyInfo> = {};
  const libKeys = profile.hobbies.filter((h) => h.source !== "fallback").map((h) => h.key);
  const hobbies = await library.getHobbies(libKeys);
  const extraKeys = new Set<string>(["wildcard"]);
  for (const h of hobbies.values()) h.includes?.forEach((k) => extraKeys.add(k));
  for (const c of await library.getCombos()) c.hobbyKeys.forEach((k) => extraKeys.add(k));
  const extra = await library.getHobbies([...extraKeys]);
  for (const h of [...extra.values(), ...hobbies.values()]) {
    info[h.key] = { key: h.key, name: h.name, emoji: h.emoji, guide: h.guide };
  }
  for (const h of profile.hobbies) {
    if (info[h.key]) {
      info[h.key] = { ...info[h.key], name: h.name };
    } else {
      // Starter-set hobbies, or a generated one we couldn't fetch right now.
      info[h.key] = { key: h.key, name: h.name, guide: fallbackGuide(h.name) };
    }
  }
  return info;
}
