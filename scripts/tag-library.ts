/**
 * One-time (re-runnable) tagging of curated chits with level / cost / social / setting,
 * so personalization filters work on the curated library too.
 *
 *   npm run tag-library        → writes scripts/library-tags.json (reviewed, committed)
 *   npm run import-library     → merges the tags into src/data/library.json
 *
 * Uses Claude Haiku once (~$0.01). Tags are data, reviewed by a human before commit.
 */
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";
import libraryJson from "../src/data/library.json";
import { Library } from "../src/domain/schemas";

const library = Library.parse(libraryJson);
const items = [
  ...library.hobbies.flatMap((h) => h.chits.map((c) => ({ id: c.id, hobby: h.name, category: c.category, text: c.text }))),
  ...library.combos.map((c) => ({ id: c.id, hobby: c.hobbyKeys.join(" + "), category: c.category, text: c.text })),
];

const Tag = z.object({
  id: z.string(),
  level: z.enum(["any", "beginner", "intermediate", "advanced"]),
  cost: z.enum(["free", "low", "paid"]),
  social: z.enum(["solo", "friends", "either"]),
  setting: z.enum(["home", "out", "anywhere"]),
});
const Out = z.object({ tags: z.array(Tag) });

const SYSTEM = `You tag activity chits for Hobby Bowl. For EVERY chit given, return one tag with its id.

level: who it suits.
- "beginner": first steps, needs no prior skill in the hobby (learn one chord, watch a beginner tutorial, read one chapter).
- "intermediate": assumes the basics (learn a full song, a 2-hour research block, a full dance choreo).
- "advanced": stretch work for experienced people (a full guitar solo, reproduce a paper's result, design an escape room).
- "any": genuinely fine at every level (wildcards, journaling a page, visiting a museum, karaoke night).
Be honest: most hobbies have a mix. Do not mark everything "any".

cost: "free" (no money), "low" (a few dollars: a coffee, a cheap ticket), "paid" (a class, a printing service, a set).
social: "solo", "friends" (needs other people), "either".
setting: "home", "out" (must leave home), "anywhere".`;

async function main() {
  const client = new Anthropic();
  const res = await client.messages.parse({
    model: process.env.HOBBY_BOWL_MODEL || "claude-haiku-5-5",
    max_tokens: 16000,
    system: SYSTEM,
    messages: [{ role: "user", content: JSON.stringify(items) }],
    output_config: { format: zodOutputFormat(Out) },
  });
  if (!res.parsed_output) throw new Error(`No parsed output (stop: ${res.stop_reason})`);
  const byId = new Map(res.parsed_output.tags.map((t) => [t.id, t]));
  const missing = items.filter((i) => !byId.has(i.id)).map((i) => i.id);
  if (missing.length) throw new Error(`Missing tags for ${missing.length} chits: ${missing.slice(0, 10).join(", ")}`);

  const tags = Object.fromEntries(items.map((i) => {
    const { level, cost, social, setting } = byId.get(i.id)!;
    return [i.id, { level, cost, social, setting }];
  }));
  writeFileSync(resolve(__dirname, "library-tags.json"), JSON.stringify(tags, null, 1) + "\n");
  const u = res.usage;
  const usd = (u.input_tokens * 0.1 + u.output_tokens * 0.5) / 1e6;
  console.log(`Tagged ${items.length} chits. Tokens in ${u.input_tokens}, out ${u.output_tokens} (≈ $${usd.toFixed(4)} on Haiku)`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
