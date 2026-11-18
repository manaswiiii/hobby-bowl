<div align="center">

# 🥣 Hobby Bowl

**Too many hobbies, never sure where to start?**
Toss them in the bowl, draw a chit, and go do the thing.

🟩 Quick · 15–30 min &nbsp;&nbsp; 🟨 Medium · ~1 hr &nbsp;&nbsp; 🟥 Big · 2+ hrs &nbsp;&nbsp; 🟪 Wildcard

</div>

---

## ✨ What it is

You know that list of hobbies you *keep meaning* to get into? Guitar, Korean, sketching, Lego, birdwatching…
Deciding **what** to do takes more energy than doing it. Hobby Bowl takes the deciding away.

1. ✍️ **Type your hobbies.** Anything at all.
2. 🥣 **Get your bowl.** Each hobby turns into little paper chits: specific, doable activities sized to the time you have.
   Not "sketching", but *"Blind contour: draw someone across the room without looking at the paper."*
3. 🎲 **Pick your time, draw, do it.** One put-back allowed. After that, the chit is yours. 💪

Stuck? Every chit has a **💡 How do I start?** guide: why it's worth it, 3 tiny first steps, and links to good free resources.

## 🍡 Features

- 🎲 **The draw.** Bowl shake, springy chit pop, never the same chit twice in a row, and it nudges you toward hobbies you haven't touched in a while
- ↩️ **The put-back rule.** One put-back per draw, then the next one is locked in (no rerolling your way out of it)
- ✅ **Did it!** Little confetti, an optional note, a streak 🔥
- ✨ **AI chits for any hobby.** Not in the curated library? Claude writes a fresh set of chits plus a starter guide, checks every link actually works, and saves it so the next person gets it instantly
- 📜 **Make it yours.** Edit, remove or add chits; star ⭐ the hobbies you want more of
- 🫶 **No account needed.** Your bowl lives in your browser

## 🧺 Under the hood

| | |
|---|---|
| 🖼️ App | Next.js 16 · React 19 · TypeScript · Tailwind CSS v4 · Motion |
| 🧠 AI chits | Claude Haiku 5.5 via the Anthropic SDK, server-side only, Zod-validated structured output |
| 🗄️ Shared hobby cache | Supabase Postgres (row-level security on, server-only access) |
| 🧪 Tests | Vitest |

The starter library has **37 hand-curated hobbies and 216 chits**. Every AI-generated hobby is cached once and shared, so it only ever costs about $0.0015 the first time anyone types it.

## 🏃 Run it locally

```bash
npm install
npm run dev
```

Then open http://localhost:3000. The curated library works with no setup at all.

To turn on AI chits, create `.env.local` (it's gitignored, never commit it):

```bash
ANTHROPIC_API_KEY=            # console.anthropic.com → API keys
NEXT_PUBLIC_SUPABASE_URL=     # Supabase project URL
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SECRET_KEY=          # server-only
```

…and run [`supabase/migrations/0001_m2_hobby_library.sql`](supabase/migrations/0001_m2_hobby_library.sql) once in the Supabase SQL Editor.

Optional knobs: `HOBBY_BOWL_MODEL` (default `claude-haiku-5-5`), `HOBBY_BOWL_PER_HOUR` (10 new hobbies per visitor per hour), `HOBBY_BOWL_DAILY_CAP` (300 per day).

```bash
npm test               # unit tests
npm run typecheck
npm run import-library # rebuild src/data/library.json from hobby-bowl-data.json
```

## 🗺️ How it fits together

```
src/
  app/            pages: / · /start · /bowl · /bowl/manage · /api/hobbies
  components/     Bowl, Chit, FilterBar, GuidePanel, HobbyInput, Celebration…
  domain/         pure logic: schemas, hobby matching, bowl building, draw rules, stats
  repos/          LibraryRepo (curated + AI) and UserRepo (localStorage) interfaces
  server/         server-only: Claude generator, link checker, Supabase, rate limits
  state/          BowlProvider, the React glue
scripts/          starter-library import + curation
supabase/         database setup
```

The UI only talks to the `domain/` and `repos/` interfaces, so swapping localStorage for real accounts later is a new repo, not a rewrite.

## 🌱 Roadmap

- [x] **M1:** the core bowl: draw, filters, put-back, Did it!, guides, manage page
- [x] **M2 (core):** AI chits for any hobby, shared cache, link checks, rate limits
- [ ] **M2 (extras):** level / budget / solo-or-friends questions, combo chits ("Japanese + karaoke"), local chits for your city
- [ ] **M3:** accounts and sync across devices
- [ ] **M4:** progress, streaks, monthly recaps, a little journal
- [ ] **M5:** share a chit, group bowls with friends

<div align="center">

---

made with 🥣 and too many hobbies

</div>
