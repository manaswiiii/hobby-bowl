import { describe, expect, it } from "vitest";
import { createBowlData, rebuildChits, resolveHobbies } from "@/domain/createBowl";
import { filterByLevel, fitsLevel, type HobbyLevel } from "@/domain/level";
import type { UserHobby } from "@/domain/schemas";
import { StaticLibraryRepo } from "@/repos/library/static";

const lib = new StaticLibraryRepo();
const levelOf = new Map(
  [...lib.raw.hobbies.flatMap((h) => h.chits), ...lib.raw.combos].map((c) => [c.id, c.level]),
);
const chitLevel = (userChitId: string) => levelOf.get(userChitId.split(":")[1]);

async function bowl(level: HobbyLevel | undefined, ...names: string[]) {
  const hobbies: UserHobby[] = (await resolveHobbies(names, lib)).map((h) => ({ ...h, level }));
  return createBowlData(hobbies, lib);
}

describe("fitsLevel", () => {
  it("beginner gets only beginner chits; expert never gets beginner", () => {
    expect(fitsLevel("advanced", "beginner")).toBe(false);
    expect(fitsLevel("intermediate", "beginner")).toBe(false);
    expect(fitsLevel("beginner", "beginner")).toBe(true);
    expect(fitsLevel("beginner", "expert")).toBe(false);
    expect(fitsLevel("advanced", "intermediate")).toBe(true);
    expect(fitsLevel("any", "expert")).toBe(true);
    expect(fitsLevel(undefined, "beginner")).toBe(true);
    expect(fitsLevel("advanced", undefined)).toBe(true);
  });
  it("keeps everything for experts if filtering would leave too few, but never for beginners", () => {
    const few = [{ level: "beginner" as const }, { level: "beginner" as const }, { level: "advanced" as const }];
    expect(filterByLevel(few, "expert")).toHaveLength(3);
    expect(filterByLevel(few, "beginner")).toHaveLength(2);
  });
});

describe("level-filtered bowls (curated library)", () => {
  const ALL = ["Electric guitar", "CS research", "Making games", "Music theory", "Sketching", "Japanese", "Puzzle games", "Building apps"];

  it("beginner bowls contain only beginner (or any) chits", async () => {
    const d = await bowl("beginner", ...ALL);
    const levels = d.chits.filter((c) => c.origin === "library" || c.origin === "combo").map((c) => chitLevel(c.id));
    expect(levels).not.toContain("advanced");
    expect(levels).not.toContain("intermediate");
    expect(levels).toContain("beginner");
  });

  it("a French beginner never draws 'change your phone to French'", async () => {
    const d = await bowl("beginner", "French");
    expect(d.chits.some((c) => c.text.includes("phone to French"))).toBe(false);
    expect(d.chits.filter((c) => c.hobbyKeys.includes("french")).length).toBeGreaterThanOrEqual(5);
  });

  it("expert bowls skip beginner chits when the hobby has enough others", async () => {
    const d = await bowl("expert", "Electric guitar", "CS research");
    const levels = d.chits.filter((c) => c.origin === "library").map((c) => chitLevel(c.id));
    expect(levels).not.toContain("beginner");
    expect(levels).toContain("advanced");
  });

  it("no level = every chit, like before", async () => {
    const d = await bowl(undefined, "Electric guitar");
    expect(d.chits.filter((c) => c.hobbyKeys.includes("electric-guitar"))).toHaveLength(lib.raw.hobbies.find((h) => h.key === "electric-guitar")!.chits.length);
  });

  it("every hobby on its own keeps a usable bowl at every level", async () => {
    const counts: string[] = [];
    for (const h of lib.raw.hobbies.filter((x) => !x.hidden)) {
      for (const level of ["beginner", "intermediate", "expert"] as const) {
        const d = await bowl(level, h.name);
        const n = d.chits.filter((c) => c.hobbyKeys.includes(h.key)).length;
        const own = h.chits.length + (h.includes ? 4 : 0);
        if (n < Math.min(5, own)) counts.push(`${h.key}@${level}=${n}`);
        // Beginners get real beginner chits, never the generic top-up.
        if (level === "beginner") expect(d.chits.filter((c) => c.origin === "fallback")).toHaveLength(0);
      }
    }
    expect(counts, counts.join(", ")).toEqual([]);
  });

  it("changing level later swaps chits but keeps removed ones removed", async () => {
    const d = await bowl("intermediate", "Electric guitar");
    const victim = d.chits.find((c) => c.hobbyKeys.includes("electric-guitar") && chitLevel(c.id) === "beginner")!;
    let chits = d.chits.map((c) => (c.id === victim.id ? { ...c, removed: true } : c));
    const withLevel = (level: HobbyLevel) => ({ ...d.profile, hobbies: d.profile.hobbies.map((h) => ({ ...h, level })) });
    chits = await rebuildChits(withLevel("expert"), chits, lib);
    const active = chits.filter((c) => !c.removed && c.hobbyKeys.includes("electric-guitar"));
    expect(active.map((c) => chitLevel(c.id))).not.toContain("beginner");
    chits = await rebuildChits(withLevel("beginner"), chits, lib);
    expect(chits.find((c) => c.id === victim.id)?.removed).toBe(true);
  });
});

describe("refreshing a bowl built from an older library", () => {
  it("stamps new bowls with the library revision", async () => {
    const d = await bowl(undefined, "Lego");
    expect(d.profile.libraryRevision).toBe(lib.revision());
  });
  it("picks up chits added since, keeping removals", async () => {
    const d = await bowl(undefined, "Sketching");
    // pretend the bowl predates the added "x" chits, and the user removed one old chit
    const old = d.chits.filter((c) => !c.id.startsWith("lib:x")).map((c, i) => (i === 0 ? { ...c, removed: true } : c));
    const refreshed = await rebuildChits({ ...d.profile, libraryRevision: "old" }, old, lib);
    expect(refreshed.some((c) => c.id.startsWith("lib:x") && !c.removed)).toBe(true);
    expect(refreshed.find((c) => c.id === old[0].id)?.removed).toBe(true);
  });
});
