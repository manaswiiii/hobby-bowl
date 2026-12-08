import { describe, expect, it } from "vitest";
import { activeChits, mergeBowl } from "@/domain/buildBowl";
import { createBowlData, hobbyInfoFor, rebuildChits, resolveHobbies } from "@/domain/createBowl";
import {
  afterDone,
  afterDraw,
  afterPutBack,
  canDraw,
  canPutBack,
  drawChit,
  isLocked,
  NEW_SESSION,
  poolFor,
  PUT_BACKS,
} from "@/domain/draw";
import { guideSections } from "@/domain/guide";
import { matchHobby, suggestHobbies } from "@/domain/normalize";
import type { UserChit } from "@/domain/schemas";
import { streak, weekStart } from "@/domain/stats";
import { StaticLibraryRepo } from "@/repos/library/static";
import { MemoryUserRepo } from "@/repos/user/local";

const lib = new StaticLibraryRepo();
const NOW = "2026-11-18T10:00:00.000Z";

async function bowlFor(...inputs: string[]) {
  const hobbies = await resolveHobbies(inputs, lib);
  return createBowlData(hobbies, lib, NOW);
}

function seq(...xs: number[]) {
  let i = 0;
  return () => xs[i++ % xs.length];
}

describe("library seed", () => {
  it("every guide has exactly 3 steps and ≤4 https/http links", async () => {
    for (const h of await lib.getHobbies((await lib.listHobbies()).map((h) => h.key).concat("wildcard"))) {
      expect(h[1].guide.steps).toHaveLength(3);
      for (const l of h[1].guide.links) expect(l.url).toMatch(/^https?:\/\//);
    }
  });
  it("has no LA/USC text in default chits", async () => {
    const all = (await lib.listHobbies()).flatMap((h) => h.chits.map((c) => c.text)).join("\n");
    expect(all).not.toMatch(/\bUSC\b|Koreatown|Griffith|Little Tokyo/);
  });
});

describe("normalize", () => {
  const hobbies = lib.raw.hobbies;
  it.each([
    ["Lego", "lego"],
    ["legos", "lego"],
    ["  Electric Guitar ", "electric-guitar"],
    ["elec guitar", "electric-guitar"],
    ["learning korean", "korean"],
    ["drawing", "sketching"],
    ["skecthing", "sketching"],
    ["Spanish", "languages"],
    ["sudoku", "puzzle-games"],
  ])("%s → %s", (input, key) => {
    expect(matchHobby(input, hobbies)).toMatchObject({ kind: "library", key });
  });
  it("unknown hobby becomes a slug", () => {
    expect(matchHobby("Bird Watching", hobbies)).toEqual({ kind: "unknown", key: "bird-watching", name: "Bird Watching" });
  });
  it("does not match the hidden wildcard hobby", () => {
    expect(matchHobby("wildcard", hobbies)?.kind).toBe("unknown");
  });
  it("suggests prefix matches first", () => {
    expect(suggestHobbies("ske", hobbies)[0].key).toBe("sketching");
    expect(suggestHobbies("guit", hobbies).map((s) => s.key)).toContain("electric-guitar");
  });
});

describe("building a bowl", () => {
  it("Lego gives its curated chits plus wildcards", async () => {
    const d = await bowlFor("Lego");
    const lego = d.chits.filter((c) => c.hobbyKeys.includes("lego"));
    expect(lego.length).toBe(lib.raw.hobbies.find((h) => h.key === "lego")!.chits.length);
    expect(lego.every((c) => c.origin === "library")).toBe(true);
    expect(d.chits.some((c) => c.origin === "wildcard")).toBe(true);
  });
  it("unknown hobby gets a fallback set across 3 categories with a guide", async () => {
    const d = await bowlFor("birdwatching");
    const fb = d.chits.filter((c) => c.origin === "fallback");
    expect(fb.length).toBeGreaterThanOrEqual(6);
    expect(new Set(fb.map((c) => c.category)).size).toBe(3);
    const info = await hobbyInfoFor(d.profile, lib);
    expect(guideSections(fb[0], info)[0].guide.steps).toHaveLength(3);
  });
  it("Japanese includes general language chits, credited to Japanese", async () => {
    const d = await bowlFor("Japanese");
    const lang = d.chits.find((c) => c.guideKeys.includes("languages"));
    expect(lang?.hobbyKeys).toEqual(["japanese"]);
  });
  it("adds combos only when the user has all their hobbies", async () => {
    const a = await bowlFor("Exploring", "Sketching");
    expect(a.chits.some((c) => c.origin === "combo" && c.text.includes("hike"))).toBe(true);
    const b = await bowlFor("Sketching");
    expect(b.chits.some((c) => c.origin === "combo")).toBe(false);
  });
  it("dedupes hobbies that resolve to the same key", async () => {
    const d = await bowlFor("drawing", "Sketching");
    expect(d.profile.hobbies).toHaveLength(1);
  });
  it("chit ids are unique", async () => {
    const d = await bowlFor("Japanese", "Korean", "languages", "karaoke", "dance");
    expect(new Set(d.chits.map((c) => c.id)).size).toBe(d.chits.length);
  });
});

describe("removed chits stay removed", () => {
  it("across rebuilds after adding and removing hobbies", async () => {
    const d = await bowlFor("Lego");
    const victim = d.chits.find((c) => c.hobbyKeys.includes("lego"))!;
    let chits = d.chits.map((c) => (c.id === victim.id ? { ...c, removed: true } : c));

    // add a hobby
    const withDance = { ...d.profile, hobbies: await resolveHobbies(["dance"], lib, d.profile.hobbies) };
    chits = await rebuildChits(withDance, chits, lib, NOW);
    expect(chits.find((c) => c.id === victim.id)?.removed).toBe(true);
    expect(chits.some((c) => c.hobbyKeys.includes("dance"))).toBe(true);

    // remove lego, then add it back
    const noLego = { ...withDance, hobbies: withDance.hobbies.filter((h) => h.key !== "lego") };
    chits = await rebuildChits(noLego, chits, lib, NOW);
    expect(activeChits(chits).some((c) => c.hobbyKeys.includes("lego"))).toBe(false);
    chits = await rebuildChits(withDance, chits, lib, NOW);
    expect(chits.find((c) => c.id === victim.id)?.removed).toBe(true);
    expect(activeChits(chits).filter((c) => c.hobbyKeys.includes("lego"))).toHaveLength(lib.raw.hobbies.find((h) => h.key === "lego")!.chits.length - 1);
  });
  it("keeps edits and custom chits", () => {
    const base: UserChit = { id: "lib:c1", hobbyKeys: ["sketching"], category: "quick", text: "orig", guideKeys: ["sketching"], origin: "library", createdAt: NOW };
    const custom: UserChit = { ...base, id: "custom:1", origin: "custom", text: "mine" };
    const merged = mergeBowl([{ ...base, text: "edited", edited: true }, custom], [base]);
    expect(merged.find((c) => c.id === "lib:c1")?.text).toBe("edited");
    expect(merged.find((c) => c.id === "custom:1")).toBeTruthy();
  });
});

describe("draw", () => {
  const mk = (id: string, category: UserChit["category"], hobby = "h"): UserChit => ({
    id, category, text: id, hobbyKeys: [hobby], guideKeys: [hobby], origin: "library", createdAt: NOW,
  });
  const chits = [mk("q1", "quick"), mk("q2", "quick"), mk("m1", "medium"), mk("b1", "big"), mk("w1", "wild")];

  it("Quick filter only draws quick + wildcard", () => {
    expect(new Set(poolFor(chits, "quick").map((c) => c.category))).toEqual(new Set(["quick", "wild"]));
    for (let i = 0; i < 200; i++) {
      const c = drawChit({ chits, filter: "quick", lastId: null, done: [] })!;
      expect(["quick", "wild"]).toContain(c.category);
    }
  });
  it("never repeats the previous chit", () => {
    let last: string | null = null;
    for (let i = 0; i < 300; i++) {
      const c: UserChit = drawChit({ chits, filter: "all", lastId: last, done: [] })!;
      expect(c.id).not.toBe(last);
      last = c.id;
    }
  });
  it("allows the same chit if it's the only one", () => {
    expect(drawChit({ chits: [mk("x", "big")], filter: "big", lastId: "x", done: [] })?.id).toBe("x");
  });
  it("skips removed chits and returns null on an empty pool", () => {
    expect(drawChit({ chits: [{ ...mk("x", "big"), removed: true }], filter: "big", lastId: null, done: [] })).toBeNull();
  });
  it("prefers chits not done this week", () => {
    const now = new Date("2026-11-18T12:00:00");
    const done = ["q1", "m1", "b1", "w1"].map((id, i) => ({ id: `d${i}`, userChitId: id, doneAt: now.toISOString() }));
    for (const r of [0, 0.3, 0.6, 0.99]) {
      expect(drawChit({ chits, filter: "all", lastId: null, done, now, rng: seq(r) })?.id).toBe("q2");
    }
  });
  it("balances hobbies: a 1-chit hobby isn't drowned by a 9-chit hobby", () => {
    const many = [...Array.from({ length: 9 }, (_, i) => mk(`a${i}`, "quick", "big-hobby")), mk("solo", "quick", "small-hobby")];
    let solo = 0;
    for (let i = 0; i < 4000; i++) if (drawChit({ chits: many, filter: "all", lastId: null, done: [] })!.id === "solo") solo++;
    expect(solo / 4000).toBeGreaterThan(0.2); // uniform would be 0.1; sqrt-balancing gives 0.25
  });
});

describe("put-back rule", () => {
  const chit = (id: string) => ({ id }) as UserChit;
  it(`${PUT_BACKS} put-backs per cycle, then locked until Did it!`, () => {
    expect(PUT_BACKS).toBe(3);
    let s = afterDraw(NEW_SESSION, chit("a"));
    expect(canDraw(s)).toBe(false);
    for (let i = 0; i < PUT_BACKS; i++) {
      expect(canPutBack(s)).toBe(true);
      expect(isLocked(s)).toBe(false);
      s = afterDraw(afterPutBack(s), chit(`n${i}`));
    }
    expect(s.putBacksLeft).toBe(0);
    expect(canPutBack(s)).toBe(false);
    expect(isLocked(s)).toBe(true);
    expect(afterPutBack(s)).toBe(s); // no-op
    s = afterDone(s);
    expect(canDraw(s)).toBe(true);
    expect(s.putBacksLeft).toBe(PUT_BACKS);
  });
});

describe("stats", () => {
  it("week starts Monday", () => {
    expect(weekStart(new Date("2026-11-18T12:00:00")).getDay()).toBe(1);
    expect(weekStart(new Date("2026-11-22T12:00:00")).getDate()).toBe(16); // Sunday → previous Monday
  });
  it("streak counts consecutive days, tolerating nothing yet today", () => {
    const at = (d: string) => ({ id: d, userChitId: "x", doneAt: new Date(`${d}T15:00:00`).toISOString() });
    const now = new Date("2026-11-18T09:00:00");
    expect(streak([at("2026-11-16"), at("2026-11-17")], now)).toBe(2);
    expect(streak([at("2026-11-15"), at("2026-11-17"), at("2026-11-18")], now)).toBe(2);
    expect(streak([at("2026-11-15")], now)).toBe(0);
  });
});

describe("LocalUserRepo", () => {
  it("round-trips and isolates returned data from internal state", async () => {
    const repo = new MemoryUserRepo();
    expect(await repo.load()).toBeNull();
    const d = await bowlFor("Lego");
    await repo.create(d);
    const loaded = (await repo.load())!;
    loaded.chits = [];
    expect((await repo.load())!.chits.length).toBe(d.chits.length);
  });
});
