/**
 * Seed script: hobby-bowl-data.json → src/data/library.json (validated Library).
 *
 *   npm run import-library
 *
 * M3 will reuse this transform to seed the Supabase library tables.
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { Library, type ComboChit, type Hobby, type LibraryChit } from "../src/domain/schemas";
import { CHIT_OVERRIDES, CHIT_REASSIGN, EXTRA_CHITS, GUIDE_OVERRIDES, HOBBIES, LA_LOCALE, TAG_FIXES } from "./library-config";

type RawChit = { id: string; category: "quick" | "medium" | "big" | "wild"; text: string; hobby: string; guideKeys: string[] };
type RawGuide = { why: string; steps: string[]; links: { label: string; url: string }[] };
type Raw = { categories: Record<string, unknown>; guides: Record<string, RawGuide>; chits: RawChit[] };

const root = resolve(__dirname, "..");
const raw: Raw = JSON.parse(readFileSync(resolve(root, "hobby-bowl-data.json"), "utf8"));
// level / cost / social / setting tags (AI-proposed by tag-library.ts, then TAG_FIXES by hand)
const tagsPath = resolve(__dirname, "library-tags.json");
const TAGS: Record<string, Pick<LibraryChit, "level" | "cost" | "social" | "setting">> = existsSync(tagsPath)
  ? JSON.parse(readFileSync(tagsPath, "utf8"))
  : {};

const keyOf = (guideName: string) => {
  const cfg = HOBBIES[guideName];
  if (!cfg) throw new Error(`No HOBBIES config for guide "${guideName}"`);
  return cfg.key;
};

const hobbies = new Map<string, Hobby>();
for (const [guideName, guide] of Object.entries(raw.guides)) {
  const cfg = HOBBIES[guideName];
  if (!cfg) throw new Error(`No HOBBIES config for guide "${guideName}"`);
  hobbies.set(cfg.key, {
    key: cfg.key,
    name: cfg.name,
    emoji: cfg.emoji,
    aliases: cfg.aliases,
    source: "curated",
    reviewed: true,
    ...(cfg.includes ? { includes: cfg.includes } : {}),
    ...(cfg.hidden ? { hidden: true } : {}),
    guide: { ...guide, ...GUIDE_OVERRIDES[guideName] },
    chits: [],
  });
}

const combos: ComboChit[] = [];
let rewritten = 0;
for (const c of raw.chits) {
  const reassign = CHIT_REASSIGN[c.id];
  const category = reassign?.category ?? c.category;
  const guideKeys = reassign?.guideKeys ?? c.guideKeys;
  const ov = CHIT_OVERRIDES[c.id];
  const text = reassign?.text ?? ov?.text ?? c.text;
  if (text !== c.text) rewritten++;
  const chit: LibraryChit = {
    id: c.id,
    category,
    text,
    ...TAGS[c.id],
    ...TAG_FIXES[c.id],
    ...(ov?.la ? { variants: [{ locale: LA_LOCALE, text: c.text }] } : {}),
  };
  if (guideKeys.length > 1) {
    combos.push({ ...chit, hobbyKeys: guideKeys.map(keyOf) });
  } else {
    hobbies.get(keyOf(guideKeys[0]))!.chits.push(chit);
  }
}

let extras = 0;
for (const [guideName, chits] of Object.entries(EXTRA_CHITS)) {
  const h = hobbies.get(keyOf(guideName))!;
  for (const c of chits) {
    if (c.text.length > 120) throw new Error(`Extra chit ${c.id} is over 120 characters`);
    h.chits.push({ ...c, ...TAG_FIXES[c.id] });
    extras++;
  }
}

const content = { categories: raw.categories, hobbies: [...hobbies.values()], combos };
const revision = createHash("sha256").update(JSON.stringify(content)).digest("hex").slice(0, 12);
const library = Library.parse({ version: 1, revision, ...content });

// Sanity checks
const allText = JSON.stringify(library.hobbies.map((h) => [h.guide, h.chits.map((c) => c.text)]));
const leaks = allText.match(/\b(USC|LA|Koreatown|Griffith|Little Tokyo|Rose Bowl|Santa Monica|Venice|Metro)\b/g);
if (leaks) throw new Error(`Persona-specific text left in library: ${[...new Set(leaks)].join(", ")}`);

const out = resolve(root, "src/data/library.json");
writeFileSync(out, JSON.stringify(library, null, 1) + "\n");
const chitCount = library.hobbies.reduce((n, h) => n + h.chits.length, 0) + library.combos.length;
console.log(
  `Wrote ${out}\n  ${library.hobbies.length} hobbies, ${chitCount} chits (${library.combos.length} combos, ${extras} added chits), ${rewritten} chits rewritten, revision ${revision}`,
);
