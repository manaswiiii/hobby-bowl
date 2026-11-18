import type { DoneEntry, UserChit, UserHobby } from "./schemas";

/** Monday 00:00 local time of the week containing `now`. */
export function weekStart(now = new Date()): Date {
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d;
}

const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

export function doneThisWeek(done: DoneEntry[], now = new Date()): DoneEntry[] {
  const ws = weekStart(now).getTime();
  return done.filter((d) => Date.parse(d.doneAt) >= ws);
}

/** Consecutive days (ending today, or yesterday if nothing yet today) with at least one chit done. */
export function streak(done: DoneEntry[], now = new Date()): number {
  const days = new Set(done.map((d) => dayKey(new Date(d.doneAt))));
  const cur = new Date(now);
  cur.setHours(12, 0, 0, 0);
  if (!days.has(dayKey(cur))) cur.setDate(cur.getDate() - 1);
  let n = 0;
  while (days.has(dayKey(cur))) {
    n++;
    cur.setDate(cur.getDate() - 1);
  }
  return n;
}

export type HobbyStat = { hobby: UserHobby; count: number; lastDone: Date | null };

export function hobbyStats(hobbies: UserHobby[], chits: UserChit[], done: DoneEntry[]): HobbyStat[] {
  const byId = new Map(chits.map((c) => [c.id, c]));
  return hobbies.map((hobby) => {
    let count = 0;
    let last = 0;
    for (const d of done) {
      if (!byId.get(d.userChitId)?.hobbyKeys.includes(hobby.key)) continue;
      count++;
      last = Math.max(last, Date.parse(d.doneAt));
    }
    return { hobby, count, lastDone: last ? new Date(last) : null };
  });
}
