/**
 * Orchestration shared by the app and tests: create a bowl from hobby inputs,
 * add/remove hobbies, and look up hobby info for guides.
 */
import type { LibraryRepo } from "@/repos/types";
import { buildDesiredChits, mergeBowl, type ChitSource, M1_SOURCES } from "./buildBowl";
import { NEW_SESSION } from "./draw";
import { fallbackGuide } from "./fallback";
import type { HobbyInfo } from "./guide";
import type { UserChit, UserData, UserHobby, UserProfile } from "./schemas";

export const newId = (prefix: string) =>
  `${prefix}:${typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : Math.random().toString(36).slice(2)}`;

/** Resolve typed hobby names into UserHobby entries (deduped by key). */
export async function resolveHobbies(inputs: string[], library: LibraryRepo, existing: UserHobby[] = []): Promise<UserHobby[]> {
  const out = [...existing];
  for (const input of inputs) {
    const m = await library.resolve(input);
    if (!m || out.some((h) => h.key === m.key)) continue;
    out.push({ key: m.key, name: m.name, source: m.kind === "library" ? "library" : "fallback" });
  }
  return out;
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
  const profile = newProfile(hobbies, now);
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
  return mergeBowl(existing, desired);
}

/** Guide + display info for every hobby a user's chits can reference. */
export async function hobbyInfoFor(profile: UserProfile, library: LibraryRepo): Promise<Record<string, HobbyInfo>> {
  const info: Record<string, HobbyInfo> = {};
  const libKeys = profile.hobbies.filter((h) => h.source === "library").map((h) => h.key);
  const hobbies = await library.getHobbies(libKeys);
  const extraKeys = new Set<string>(["wildcard"]);
  for (const h of hobbies.values()) h.includes?.forEach((k) => extraKeys.add(k));
  for (const c of await library.getCombos()) c.hobbyKeys.forEach((k) => extraKeys.add(k));
  const extra = await library.getHobbies([...extraKeys]);
  for (const h of [...extra.values(), ...hobbies.values()]) {
    info[h.key] = { key: h.key, name: h.name, emoji: h.emoji, guide: h.guide };
  }
  for (const h of profile.hobbies) {
    if (h.source === "library") {
      if (info[h.key]) info[h.key] = { ...info[h.key], name: h.name };
    } else {
      // M2: generated hobbies will carry their own guide from the library cache.
      info[h.key] = { key: h.key, name: h.name, guide: fallbackGuide(h.name) };
    }
  }
  return info;
}
