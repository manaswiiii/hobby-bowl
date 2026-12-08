/**
 * Draw logic and the put-back rule (pure, deterministic given an rng).
 */
import type { CategoryId, DoneEntry, DrawSession, UserChit } from "./schemas";
import { weekStart } from "./stats";

export type Filter = "all" | Exclude<CategoryId, "wild">;

/** Chits eligible under a time filter. Wildcards are always included. */
export function poolFor(chits: UserChit[], filter: Filter): UserChit[] {
  return chits.filter((c) => !c.removed && (filter === "all" || c.category === filter || c.category === "wild"));
}

export type DrawInput = {
  chits: UserChit[];
  filter: Filter;
  lastId: string | null;
  done: DoneEntry[];
  focusKeys?: string[];
  now?: Date;
  rng?: () => number;
};

const DAY = 86_400_000;

/**
 * Pick one chit:
 * 1. never the same chit twice in a row (unless it's the only one),
 * 2. prefer chits not done this week,
 * 3. weight so every hobby gets airtime (big hobbies don't drown small ones),
 *    with a light boost for hobbies not done in the last week and for focus hobbies.
 */
export function drawChit({ chits, filter, lastId, done, focusKeys = [], now = new Date(), rng = Math.random }: DrawInput): UserChit | null {
  let pool = poolFor(chits, filter);
  if (pool.length > 1) pool = pool.filter((c) => c.id !== lastId);
  if (!pool.length) return null;

  const ws = weekStart(now).getTime();
  const doneThisWeek = new Set(done.filter((d) => Date.parse(d.doneAt) >= ws).map((d) => d.userChitId));
  const notYet = pool.filter((c) => !doneThisWeek.has(c.id));
  const candidates = notYet.length ? notYet : pool;

  const byId = new Map(chits.map((c) => [c.id, c]));
  const lastDoneByHobby = new Map<string, number>();
  for (const d of done) {
    const c = byId.get(d.userChitId);
    if (!c) continue;
    const t = Date.parse(d.doneAt);
    for (const k of c.hobbyKeys) lastDoneByHobby.set(k, Math.max(lastDoneByHobby.get(k) ?? 0, t));
  }

  const perHobby = new Map<string, number>();
  const hobbyOf = (c: UserChit) => c.hobbyKeys[0] ?? `_${c.origin}`;
  for (const c of candidates) perHobby.set(hobbyOf(c), (perHobby.get(hobbyOf(c)) ?? 0) + 1);

  const focus = new Set(focusKeys);
  const weights = candidates.map((c) => {
    let w = 1 / Math.sqrt(perHobby.get(hobbyOf(c))!);
    if (c.category === "wild") w *= 0.25; // wildcards stay a rare treat
    if (c.hobbyKeys.some((k) => focus.has(k))) w *= 1.5;
    if (c.hobbyKeys.length && c.hobbyKeys.every((k) => now.getTime() - (lastDoneByHobby.get(k) ?? 0) > 7 * DAY)) w *= 1.3;
    return w;
  });

  const total = weights.reduce((a, b) => a + b, 0);
  let r = rng() * total;
  for (let i = 0; i < candidates.length; i++) {
    r -= weights[i];
    if (r < 0) return candidates[i];
  }
  return candidates[candidates.length - 1];
}

// ---------- session (put-back rule) ----------

/** Put-backs allowed per draw cycle; after the last one, the next chit is locked in. */
export const PUT_BACKS = 3;

export const NEW_SESSION: DrawSession = { currentId: null, lastId: null, putBacksLeft: PUT_BACKS };

export const canDraw = (s: DrawSession) => s.currentId === null;
export const canPutBack = (s: DrawSession) => s.currentId !== null && s.putBacksLeft > 0;
export const canMarkDone = (s: DrawSession) => s.currentId !== null;
/** After the one put-back, the next chit drawn is locked in. */
export const isLocked = (s: DrawSession) => s.currentId !== null && s.putBacksLeft === 0;

export function afterDraw(s: DrawSession, chit: UserChit): DrawSession {
  return { ...s, currentId: chit.id, lastId: chit.id };
}

export function afterPutBack(s: DrawSession): DrawSession {
  if (!canPutBack(s)) return s;
  return { ...s, currentId: null, putBacksLeft: s.putBacksLeft - 1 };
}

export function afterDone(s: DrawSession): DrawSession {
  return { ...s, currentId: null, putBacksLeft: PUT_BACKS };
}
