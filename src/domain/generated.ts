/**
 * Shape the LLM returns for a new hobby, and the pure clean-up that turns it
 * into a library `Hobby` (enforcing SPEC §4.3 rules regardless of what the model did).
 */
import { z } from "zod";
import { clean, displayName, slugify } from "./normalize";
import { Hobby, type LibraryChit } from "./schemas";

export const GenChit = z.object({
  category: z.enum(["quick", "medium", "big"]),
  text: z.string(),
  level: z.enum(["any", "beginner", "intermediate", "advanced"]),
  cost: z.enum(["free", "low", "paid"]),
  social: z.enum(["solo", "friends", "either"]),
  setting: z.enum(["home", "out", "anywhere"]),
});

export const GenOutput = z.object({
  verdict: z.enum(["new", "existing", "reject"]),
  existing_key: z.string().nullable(),
  reject_reason: z.string().nullable(),
  hobby: z
    .object({
      name: z.string(),
      emoji: z.string(),
      aliases: z.array(z.string()),
      why: z.string(),
      steps: z.array(z.string()),
      links: z.array(z.object({ label: z.string(), url: z.string() })),
      chits: z.array(GenChit),
    })
    .nullable(),
});
export type GenOutput = z.infer<typeof GenOutput>;
export type GenHobby = NonNullable<GenOutput["hobby"]>;

export const MAX_CHIT_CHARS = 120;
export const MIN_CHITS = 6;
export const MAX_CHITS = 10;

export type SanitizeResult = { ok: true; hobby: Hobby } | { ok: false; reason: string };

/** Enforce the rules on model output. Links are validated separately (network). */
export function sanitizeGenerated(input: string, g: GenHobby, links: { label: string; url: string }[], model: string): SanitizeResult {
  const name = displayName(g.name.trim().slice(0, 40)) || displayName(input);
  const key = slugify(name) || slugify(input);
  if (!key) return { ok: false, reason: "empty name" };

  const seen = new Set<string>();
  const chits: LibraryChit[] = [];
  for (const c of g.chits) {
    const text = c.text.trim().replace(/\s+/g, " ");
    const norm = text.toLowerCase();
    if (!text || text.length > MAX_CHIT_CHARS || seen.has(norm)) continue;
    if (!/^[\p{Lu}\p{Extended_Pictographic}0-9]/u.test(text)) continue; // should start like a sentence ("Draw…")
    seen.add(norm);
    chits.push({
      id: `g-${key}-${chits.length}`,
      category: c.category,
      text,
      level: c.level,
      cost: c.cost,
      social: c.social,
      setting: c.setting,
    });
    if (chits.length === MAX_CHITS) break;
  }
  if (chits.length < MIN_CHITS) return { ok: false, reason: `only ${chits.length} usable chits` };
  if (new Set(chits.map((c) => c.category)).size < 2) return { ok: false, reason: "chits span fewer than 2 categories" };

  const steps = g.steps.map((s) => s.trim()).filter(Boolean);
  if (steps.length < 3) return { ok: false, reason: "guide has fewer than 3 steps" };

  const aliases = [...new Set([clean(input), clean(name), ...g.aliases.map(clean)])].filter((a) => a && a.length <= 48).slice(0, 12);

  const parsed = Hobby.safeParse({
    key,
    name,
    emoji: [...g.emoji.trim()].slice(0, 2).join("") || undefined,
    aliases,
    source: "generated",
    reviewed: false,
    guide: { why: g.why.trim().slice(0, 240), steps: steps.slice(0, 3), links: links.slice(0, 4) },
    chits,
  });
  if (!parsed.success) return { ok: false, reason: parsed.error.message };
  void model;
  return { ok: true, hobby: parsed.data };
}
