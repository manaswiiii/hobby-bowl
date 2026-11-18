/**
 * Signing in on a device that already has a bowl: fold it into the account's
 * bowl so nothing is lost.
 * - hobbies: the account's, plus any this device has that the account doesn't
 * - chits: the account's version wins; this device's extra chits (custom ones,
 *   chits of its extra hobbies) are added; removed on either side stays removed
 * - done history: union of both
 * - draw session: the account's
 */
import type { UserData } from "./schemas";

export function mergeBowls(account: UserData, device: UserData): UserData {
  const hobbies = [...account.profile.hobbies];
  for (const h of device.profile.hobbies) if (!hobbies.some((x) => x.key === h.key)) hobbies.push(h);

  const deviceById = new Map(device.chits.map((c) => [c.id, c]));
  const chits = account.chits.map((c) => (deviceById.get(c.id)?.removed && !c.removed ? { ...c, removed: true } : c));
  const accountIds = new Set(account.chits.map((c) => c.id));
  for (const c of device.chits) if (!accountIds.has(c.id)) chits.push(c);

  const doneIds = new Set(account.done.map((d) => d.id));
  const done = [...account.done, ...device.done.filter((d) => !doneIds.has(d.id))].sort((a, b) => a.doneAt.localeCompare(b.doneAt));

  const sameLibrary = account.profile.libraryRevision === device.profile.libraryRevision;
  return {
    ...account,
    profile: {
      ...account.profile,
      hobbies,
      // different library versions → let the background refresh rebuild once
      libraryRevision: sameLibrary ? account.profile.libraryRevision : undefined,
    },
    chits,
    done,
  };
}
