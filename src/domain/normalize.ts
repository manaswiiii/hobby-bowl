/**
 * Map free-text hobby input to a canonical hobby key.
 * M1: aliases → light fuzzy match → otherwise a slug for a "fallback" hobby.
 * M2: the LibraryRepo adds an LLM step for misses behind the same signature.
 */
import type { Hobby } from "./schemas";

export type HobbyMatch =
  | { kind: "library"; key: string; name: string; emoji?: string }
  | { kind: "generated"; key: string; name: string; emoji?: string }
  /** Not in the library and no AI chits (yet): gets the starter set. `note` says why. */
  | { kind: "unknown"; key: string; name: string; note?: string }
  | { kind: "rejected"; key: string; name: string; reason: string };

export function clean(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKC")
    .replace(/[’']/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

export function slugify(input: string): string {
  return clean(input)
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

/** "  sourdough BAKING " → "Sourdough baking" */
export function displayName(input: string): string {
  const s = input.replace(/\s+/g, " ").trim();
  return s.charAt(0).toUpperCase() + s.slice(1);
}

const FILLER = /^(learning|learn|playing|play|doing|getting into|practicing|practising|studying|the|my|some|more)\s+/;

function variants(s: string): string[] {
  const out = new Set([s]);
  let t = s;
  for (let i = 0; i < 3; i++) t = t.replace(FILLER, "");
  out.add(t);
  for (const v of [...out]) {
    if (v.endsWith("s")) out.add(v.slice(0, -1));
    else out.add(v + "s");
    out.add(v.replace(/\band\b/g, "&"));
    out.add(v.replace(/&/g, "and"));
  }
  return [...out].filter(Boolean);
}

function levenshtein(a: string, b: string): number {
  if (Math.abs(a.length - b.length) > 2) return 3;
  const dp = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = dp[j];
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return dp[b.length];
}

type Index = Map<string, Hobby>;
const indexCache = new WeakMap<readonly Hobby[], Index>();

function indexOf(hobbies: readonly Hobby[]): Index {
  let idx = indexCache.get(hobbies);
  if (idx) return idx;
  idx = new Map();
  for (const h of hobbies) {
    if (h.hidden) continue;
    for (const term of [h.key, clean(h.name), ...h.aliases.map(clean)]) {
      if (!idx.has(term)) idx.set(term, h);
    }
  }
  indexCache.set(hobbies, idx);
  return idx;
}

export function matchHobby(input: string, hobbies: readonly Hobby[]): HobbyMatch | null {
  const q = clean(input);
  if (!q) return null;
  const idx = indexOf(hobbies);
  const hit = (h: Hobby): HobbyMatch => ({ kind: "library", key: h.key, name: h.name, emoji: h.emoji });

  for (const v of variants(q)) {
    const h = idx.get(v);
    if (h) return hit(h);
  }
  // typo tolerance for longer words ("skecthing", "astronmy")
  if (q.length >= 5) {
    let best: { h: Hobby; d: number } | null = null;
    for (const [term, h] of idx) {
      if (term.length < 5) continue;
      const d = levenshtein(q, term);
      if (d <= (q.length >= 8 ? 2 : 1) && (!best || d < best.d)) best = { h, d };
    }
    if (best) return hit(best.h);
  }
  const key = slugify(q);
  if (!key) return null;
  return { kind: "unknown", key, name: displayName(input) };
}

export type Suggestion = { key: string; name: string; emoji?: string; matched: string };

/** Autocomplete: library hobbies whose name or alias starts with / contains the query. */
export function suggestHobbies(input: string, hobbies: readonly Hobby[], limit = 6): Suggestion[] {
  const q = clean(input);
  if (!q) return [];
  const scored: { s: Suggestion; score: number }[] = [];
  for (const h of hobbies) {
    if (h.hidden) continue;
    let score = Infinity;
    let matched = h.name;
    for (const term of [clean(h.name), ...h.aliases.map(clean)]) {
      const i = term.indexOf(q);
      if (i === -1) continue;
      const sc = (i === 0 ? 0 : 10) + (term === clean(h.name) ? 0 : 1) + term.length / 100;
      if (sc < score) {
        score = sc;
        matched = term;
      }
    }
    if (score < Infinity) scored.push({ s: { key: h.key, name: h.name, emoji: h.emoji, matched }, score });
  }
  return scored.sort((a, b) => a.score - b.score).slice(0, limit).map((x) => x.s);
}
