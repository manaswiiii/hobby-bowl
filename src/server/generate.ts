import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import libraryJson from "@/data/library.json";
import { GenOutput, MAX_CHIT_CHARS, sanitizeGenerated } from "@/domain/generated";
import { Library, type Hobby } from "@/domain/schemas";
import { serverEnv } from "./env";
import { validateLinks } from "./links";

const library = Library.parse(libraryJson);
const selectable = library.hobbies.filter((h) => !h.hidden);

/** A few curated hobbies as few-shot examples of tone and specificity. */
const EXAMPLE_KEYS = ["sketching", "stargazing", "lego"];
const examples = EXAMPLE_KEYS.map((k) => library.hobbies.find((h) => h.key === k)!).map((h) => ({
  name: h.name,
  why: h.guide.why,
  steps: h.guide.steps,
  links: h.guide.links,
  chits: h.chits.map((c) => ({ category: c.category, text: c.text })),
}));

const SYSTEM = `You write content for Hobby Bowl, a site where people type in hobbies and get a bowl of small paper "chits": specific, doable activities they draw at random and then do.

Given one hobby a user typed, decide one of:
- "existing": it is the same hobby as one already in our library (a synonym, spelling or language variant). Set existing_key to that library key. Only do this when it is truly the same activity; a related but different hobby is "new".
- "reject": it is not a hobby, is gibberish, or is harmful, dangerous, illegal, sexual, hateful or self-harm related. Set reject_reason to a short, friendly sentence.
- "new": write the hobby.

For "new", write:
- name: short canonical name in sentence case ("Birdwatching", "Sourdough baking").
- emoji: one emoji that fits.
- aliases: 3-8 other ways people might type it (lowercase).
- chits: 8 to 10 chits. Spread across categories: about 3-4 "quick" (15-30 min), 3 "medium" (~1 hour), 2-3 "big" (2+ hours, often going somewhere or with friends). Rules for every chit:
  - starts with a verb, ${MAX_CHIT_CHARS} characters max, one sentence, no trailing period;
  - specific and doable in its time, never vague ("Practice birdwatching" is bad; "Identify 3 birds outside your window using the Merlin app" is good);
  - creative and playful: most chits should have a twist, like a constraint, a mini game, a funny angle or a surprising combination ("Dance like a different animal for each song on a 3-song shuffle", "Give a 60-second retirement toast to an object in your room", "Draw what's in your bag as museum artifacts, each with a fancy label"). At most one "watch a tutorial" chit; avoid bland ones like "practice X for 30 minutes";
  - quick and medium chits need no gear purchases; mostly free; no place names or city-specific spots;
  - don't assume what people have: no yard, garden, balcony or car (say "a nearby park", "a window", "on foot or by transit"), and no supplies or gear lying around, for this hobby or any other (no "with your Lego", "your paints", "your guitar"). Beginner chits should work with things almost everyone has: a phone, paper, a pen, kitchen basics, or a free app or website. If a chit needs something, name the cheap or free way to get it;
  - cover every skill level so beginners and experts both get a full bowl: at least 4 "beginner" (true first steps someone who has never tried it could do today), 3 "intermediate" (assumes the basics) and 2 "advanced" (stretch goals for experienced people); use "any" only for chits that truly suit everyone;
  - tag level, cost, social and setting honestly.
- why: one encouraging line on why this hobby is worth it.
- steps: exactly 3 concrete first steps for a total beginner.
- links: 2-4 well-known, long-lived free resources (official sites, Wikipedia, major nonprofits, popular free courses or apps, or a YouTube search URL like https://www.youtube.com/results?search_query=...). https only. Never invent URLs; if unsure, use a YouTube search URL.

Safety: no dangerous activities, no medical or financial advice. Keep everything kind and inclusive.

Match the tone and specificity of these curated examples:
${JSON.stringify(examples, null, 1)}

Library keys (for "existing"):
${selectable.map((h) => `${h.key} = ${h.name}`).join("\n")}`;

export type GenerateResult =
  | { kind: "generated"; hobby: Hobby; usage: { input: number; output: number } }
  | { kind: "existing"; key: string; usage: { input: number; output: number } }
  | { kind: "rejected"; reason: string; usage: { input: number; output: number } }
  | { kind: "failed"; reason: string; usage: { input: number; output: number } };

let client: Anthropic | null = null;
const anthropic = () => (client ??= new Anthropic());

export async function generateHobby(input: string): Promise<GenerateResult> {
  const model = serverEnv.generationModel();
  let usage = { input: 0, output: 0 };
  let res;
  try {
    res = await anthropic().messages.parse({
      model,
      max_tokens: 8000,
      cache_control: { type: "ephemeral" },
      // No extended thinking + low effort: fast, and plenty for short creative lists.
      thinking: { type: "disabled" },
      output_config: { format: zodOutputFormat(GenOutput), effort: "low" },
      system: SYSTEM,
      messages: [{ role: "user", content: `Hobby the user typed: ${JSON.stringify(input)}` }],
    });
  } catch (e) {
    if (e instanceof Anthropic.RateLimitError) return { kind: "failed", reason: "anthropic rate limited", usage };
    if (e instanceof Anthropic.APIError) return { kind: "failed", reason: `anthropic ${e.status}: ${e.message}`, usage };
    throw e;
  }
  usage = { input: res.usage.input_tokens + (res.usage.cache_read_input_tokens ?? 0) + (res.usage.cache_creation_input_tokens ?? 0), output: res.usage.output_tokens };

  if (res.stop_reason === "refusal") return { kind: "rejected", reason: "That one isn't something we can make chits for.", usage };
  const out = res.parsed_output;
  if (!out) return { kind: "failed", reason: `unparseable output (stop: ${res.stop_reason})`, usage };

  if (out.verdict === "reject") {
    return { kind: "rejected", reason: out.reject_reason || "That doesn't look like a hobby we can make chits for.", usage };
  }
  if (out.verdict === "existing") {
    if (out.existing_key && selectable.some((h) => h.key === out.existing_key)) return { kind: "existing", key: out.existing_key, usage };
    return { kind: "failed", reason: `unknown existing_key ${out.existing_key}`, usage };
  }
  if (!out.hobby) return { kind: "failed", reason: "verdict new without hobby", usage };

  const links = await validateLinks(out.hobby.links.slice(0, 6));
  const s = sanitizeGenerated(input, out.hobby, links, model);
  if (!s.ok) return { kind: "failed", reason: s.reason, usage };
  return { kind: "generated", hobby: s.hobby, usage };
}
