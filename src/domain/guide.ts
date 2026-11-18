import type { Guide, UserChit } from "./schemas";

/** What the UI needs to know about each hobby a chit can reference. */
export type HobbyInfo = { key: string; name: string; emoji?: string; guide: Guide };

export type GuideSection = { title: string; guide: Guide };

/** The why / 3 steps / links sections to show under "How do I start?". */
export function guideSections(chit: UserChit, info: Record<string, HobbyInfo>): GuideSection[] {
  const keys = chit.guideKeys.length ? chit.guideKeys : chit.hobbyKeys;
  const out: GuideSection[] = [];
  for (const k of keys) {
    const h = info[k];
    if (h && !out.some((s) => s.title === h.name)) out.push({ title: h.name, guide: h.guide });
  }
  return out;
}

/** "Sketching", "Exploring places + Sketching", or a custom label. */
export function hobbyLabel(chit: UserChit, info: Record<string, HobbyInfo>): string {
  if (chit.origin === "wildcard") return "Wildcard";
  const names = chit.hobbyKeys.map((k) => info[k]?.name).filter(Boolean);
  if (names.length) return names.join(" + ");
  return chit.label || "Your own";
}
