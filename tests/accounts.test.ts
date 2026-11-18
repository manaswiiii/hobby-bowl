import { describe, expect, it } from "vitest";
import { createBowlData, resolveHobbies } from "@/domain/createBowl";
import { mergeBowls } from "@/domain/mergeAccounts";
import type { UserChit } from "@/domain/schemas";
import { StaticLibraryRepo } from "@/repos/library/static";

const lib = new StaticLibraryRepo();
const make = async (...names: string[]) => createBowlData(await resolveHobbies(names, lib), lib);

describe("mergeBowls (sign in on a device that already has a bowl)", () => {
  it("keeps the account's bowl and adds the device's extra hobbies and chits", async () => {
    const account = await make("Lego", "Sketching");
    const device = await make("Lego", "Pottery-not-in-library");
    const custom: UserChit = { id: "custom:1", hobbyKeys: [], category: "quick", text: "Mine", guideKeys: [], origin: "custom", createdAt: "" };
    device.chits.push(custom);
    const m = mergeBowls(account, device);
    expect(m.profile.id).toBe(account.profile.id);
    expect(m.profile.hobbies.map((h) => h.key)).toEqual(["lego", "sketching", "pottery-not-in-library"]);
    expect(m.chits.some((c) => c.id === "custom:1")).toBe(true);
    expect(m.chits.some((c) => c.hobbyKeys.includes("sketching"))).toBe(true);
    expect(new Set(m.chits.map((c) => c.id)).size).toBe(m.chits.length);
  });

  it("a chit removed on either side stays removed", async () => {
    const account = await make("Lego");
    const device = structuredClone(account);
    const id = device.chits[0].id;
    device.chits[0] = { ...device.chits[0], removed: true };
    expect(mergeBowls(account, device).chits.find((c) => c.id === id)?.removed).toBe(true);
  });

  it("combines done history without duplicates, oldest first", async () => {
    const account = await make("Lego");
    const device = await make("Lego");
    account.done = [{ id: "d1", userChitId: "x", doneAt: "2026-11-10T00:00:00.000Z" }];
    device.done = [
      { id: "d1", userChitId: "x", doneAt: "2026-11-10T00:00:00.000Z" },
      { id: "d0", userChitId: "y", doneAt: "2026-11-01T00:00:00.000Z" },
    ];
    expect(mergeBowls(account, device).done.map((d) => d.id)).toEqual(["d0", "d1"]);
  });

  it("asks for a library refresh when the two were built from different versions", async () => {
    const account = await make("Lego");
    const device = await make("Lego");
    expect(mergeBowls(account, device).profile.libraryRevision).toBe(lib.revision());
    device.profile.libraryRevision = "older";
    expect(mergeBowls(account, device).profile.libraryRevision).toBeUndefined();
  });
});
