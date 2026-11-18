import { describe, expect, it } from "vitest";
import { activeChits, mergeBowl } from "@/domain/buildBowl";
import { createBowlData, resolveHobbiesDetailed } from "@/domain/createBowl";
import { sanitizeGenerated, type GenHobby } from "@/domain/generated";
import type { HobbyMatch } from "@/domain/normalize";
import type { Hobby, UserChit } from "@/domain/schemas";
import { StaticLibraryRepo } from "@/repos/library/static";

const chit = (category: "quick" | "medium" | "big", text: string) => ({ category, text, level: "beginner" as const, cost: "free" as const, social: "solo" as const, setting: "anywhere" as const });

const good: GenHobby = {
  name: "birdwatching",
  emoji: "🐦",
  aliases: ["Bird Watching", "birding"],
  why: "Birds are everywhere, so every walk becomes a treasure hunt.",
  steps: ["Download Merlin.", "Sit by a window for 10 minutes.", "Write down every bird you see.", "extra step"],
  links: [],
  chits: [
    chit("quick", "Identify 3 birds outside your window using the Merlin app"),
    chit("quick", "Sketch one bird you saw today"),
    chit("quick", "Learn the call of one common bird"),
    chit("medium", "Walk a park loop and log every species you spot"),
    chit("medium", "Make a simple bird feeder from a milk carton"),
    chit("big", "Join a local Audubon bird walk"),
    chit("big", "Visit a wetland at sunrise and count birds for two hours"),
    chit("quick", "practice birdwatching"), // lowercase start → dropped
    chit("quick", "x".repeat(130)), // too long → dropped
    chit("quick", "Identify 3 birds outside your window using the Merlin app"), // duplicate → dropped
  ],
};

describe("sanitizeGenerated", () => {
  it("cleans a good hobby", () => {
    const r = sanitizeGenerated("bird watching", good, [{ label: "Merlin", url: "https://merlin.allaboutbirds.org" }], "m");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.hobby.key).toBe("birdwatching");
    expect(r.hobby.name).toBe("Birdwatching");
    expect(r.hobby.source).toBe("generated");
    expect(r.hobby.reviewed).toBe(false);
    expect(r.hobby.chits).toHaveLength(7);
    expect(r.hobby.guide.steps).toHaveLength(3);
    expect(r.hobby.aliases).toEqual(expect.arrayContaining(["bird watching", "birding", "birdwatching"]));
    for (const c of r.hobby.chits) expect(c.text.length).toBeLessThanOrEqual(120);
  });
  it("rejects too few chits or a single category", () => {
    expect(sanitizeGenerated("x", { ...good, chits: good.chits.slice(0, 3) }, [], "m").ok).toBe(false);
    expect(sanitizeGenerated("x", { ...good, chits: good.chits.slice(0, 7).map((c) => ({ ...c, category: "quick" as const })) }, [], "m").ok).toBe(false);
  });
  it("rejects a guide with fewer than 3 steps", () => {
    expect(sanitizeGenerated("x", { ...good, steps: ["one", "two"] }, [], "m").ok).toBe(false);
  });
});

/** A library repo that also "generates" one hobby, like ApiLibraryRepo would. */
class FakeApiRepo extends StaticLibraryRepo {
  constructor(private gen: Hobby | null, private reject = false) {
    super();
  }
  async resolve(input: string): Promise<HobbyMatch | null> {
    const m = await super.resolve(input);
    if (m?.kind !== "unknown") return m;
    if (this.reject) return { kind: "rejected", key: m.key, name: m.name, reason: "nope" };
    return this.gen ? { kind: "generated", key: this.gen.key, name: this.gen.name } : m;
  }
  async getHobbies(keys: string[]) {
    const out = await super.getHobbies(keys);
    if (this.gen && keys.includes(this.gen.key)) out.set(this.gen.key, this.gen);
    return out;
  }
}

describe("generated hobbies in a bowl", () => {
  const s = sanitizeGenerated("birdwatching", good, [], "m");
  const birding = s.ok ? s.hobby : (null as never);

  it("gets AI chits with origin 'generated'", async () => {
    const lib = new FakeApiRepo(birding);
    const { hobbies } = await resolveHobbiesDetailed(["Lego", "bird watching"], lib);
    expect(hobbies.map((h) => h.source)).toEqual(["library", "generated"]);
    const d = await createBowlData(hobbies, lib);
    const gen = d.chits.filter((c) => c.origin === "generated");
    expect(gen).toHaveLength(7);
    expect(gen.every((c) => c.hobbyKeys[0] === "birdwatching" && c.id.startsWith("gen:"))).toBe(true);
  });
  it("reports rejected inputs", async () => {
    const r = await resolveHobbiesDetailed(["Lego", "asdfgh"], new FakeApiRepo(null, true));
    expect(r.rejected).toEqual([{ input: "asdfgh", reason: "nope" }]);
    expect(r.hobbies).toHaveLength(1);
  });
  it("keeps chits of a hobby that can't be loaded right now", () => {
    const c: UserChit = { id: "gen:g-x-0", hobbyKeys: ["x"], category: "quick", text: "t", guideKeys: ["x"], origin: "generated", createdAt: "" };
    expect(activeChits(mergeBowl([c], [], new Set(["x"])))).toHaveLength(1);
    expect(mergeBowl([c], [])).toHaveLength(0);
  });
});
