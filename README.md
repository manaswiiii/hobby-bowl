# 🥣 Hobby Bowl

Type in your hobbies, get a personal bowl of doable activity chits, pick how much time you have, draw one and do it.
See `SPEC.md` for the product spec. This is milestone **M1**: core bowl, starter library, local storage, no accounts.

```bash
npm install
npm run dev            # http://localhost:3000
npm test               # domain unit tests (Vitest)
npm run import-library # regenerate src/data/library.json from hobby-bowl-data.json
```

## Routes

| Route | What |
|---|---|
| `/` | Landing page with a live demo bowl (in memory only) |
| `/start` | Onboarding: hobby chips with autocomplete → "Filling your bowl…" |
| `/bowl` | Time filter, draw, put back (1 per cycle), Did it! (+ note), How do I start? |
| `/bowl/manage` | Hobbies (add / remove / ★ focus), all chits by color or hobby, edit, remove, add your own, restore, reset |

## Architecture

```
UI (src/app, src/components)
  │  useBowl()  ← src/state/BowlProvider.tsx
  ▼
Domain (src/domain, pure TS + Zod)
  schemas.ts     data model from SPEC §5 (validates seed, storage, and later LLM output / DB rows)
  normalize.ts   free text → hobby key (aliases, plural/filler stripping, typo tolerance)
  buildBowl.ts   ChitSource pipeline + mergeBowl (keeps edits, removals, custom chits)
  draw.ts        weighted draw + put-back session rules
  guide.ts, stats.ts, fallback.ts, createBowl.ts
  ▼
Repositories (src/repos): all async
  LibraryRepo  M1 StaticLibraryRepo (bundled src/data/library.json)
  UserRepo     M1 LocalUserRepo (localStorage key "hobby-bowl:v1"), MemoryUserRepo for demo/tests
  index.ts     the one place implementations are wired
```

**Starter library.** `scripts/import-library.ts` converts `hobby-bowl-data.json` into 37 hobbies plus 6 combo chits.
`scripts/library-config.ts` holds the hand curation: keys, names, emoji, aliases, `includes`
(e.g. Japanese also pulls in the general language chits), and rewrites for the 34 chits and 12 guides
that were specific to the founder (USC / LA). LA originals are kept as `variants: [{ locale: "los-angeles" }]`
so M2 localization can bring them back.

**Unknown hobbies** (e.g. "birdwatching") get an 8-chit templated starter set (`origin: "fallback"`) and a
generic guide, marked "starter set · AI chits coming soon".

**Draw.** Filter + wildcards → never the previous chit → prefer not-done-this-week → weight by
1/√(chits in that hobby) so small hobbies get airtime, ×1.5 for ★ focus hobbies, ×1.3 for hobbies untouched for a week.
The put-back session is persisted, so reloading can't dodge the rule.

## Where M2 / M3 plug in

- **M2 (AI chits):** add `app/api/hobbies/route.ts` (server-only Claude call, Zod-validated with the same
  `Hobby` schema, link checking, rate limit, shared cache) and an `ApiLibraryRepo` whose `resolve()` falls back to
  the LLM. Add `generatedSource`, combo and local `ChitSource`s to the list in `buildBowl.ts`. Swap the wiring in
  `src/repos/index.ts`. `fallback` chits can then be upgraded to `generated`. `LibraryChit` already carries
  `level / cost / social / setting` for the personalization filters.
- **M3 (Supabase):** implement `UserRepo` as `SupabaseUserRepo` (granular methods map to row upserts), add a
  `migrateLocalToRemote()` on signup (read `LocalUserRepo.load()`, write via `create()`), and seed the library
  tables with the same import transform. `subscribe()` becomes a realtime channel.
