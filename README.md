<div align="center">

# 🥣 Hobby Bowl

**Too many hobbies, never sure where to start?**
Toss them in the bowl, draw a chit, and go do the thing.

### 👉 [hobby-bowl.vercel.app](https://hobby-bowl.vercel.app)

🟩 Quick · 15–30 min &nbsp;&nbsp; 🟨 Medium · ~1 hr &nbsp;&nbsp; 🟥 Big · 2+ hrs &nbsp;&nbsp; 🟪 Wildcard

</div>

---

## ✨ What it is

You know that list of hobbies you *keep meaning* to get into? Guitar, Korean, sketching, Lego, birdwatching…
Deciding **what** to do takes more energy than doing it. Hobby Bowl takes the deciding away.

1. ✍️ **Type your hobbies.** Anything at all, and tell us if you're a beginner, intermediate or expert.
2. 🥣 **Get your bowl.** Each hobby turns into little paper chits: specific, doable activities sized to the time you have.
   Not "sketching", but *"Blind contour: draw someone across the room without looking at the paper."*
3. 🎲 **Pick your time, draw, do it.** Up to three put-backs. After that, the chit is yours. 💪

Stuck? Every chit has a **💡 How do I start?** guide: why it's worth it, 3 tiny first steps, and links to good free resources.

## 🍡 Features

- 🎲 **The draw.** Bowl shake, springy chit pop, never the same chit twice in a row, nudges toward hobbies you haven't touched lately; wildcards stay a rare treat
- ↩️ **The put-back rule.** Up to three put-backs per draw, then the next one is locked in (no rerolling your way out of it)
- ✅ **Did it!** Little confetti, an optional note, a streak 🔥, and a reset button when you want a fresh start
- 🌱 **Your level, per hobby.** Beginners get real first steps (no gear, yard or car assumed), experts get stretch goals
- ✨ **AI chits for any hobby.** Not in the curated library? Your bowl fills instantly, and Claude writes fresh, playful chits plus a starter guide in the background. Every link is checked, and the result is cached so the next person gets it for free
- ☁️ **Sync across devices.** Sign in with Google or an email link; mark something done on your phone and your laptop updates live. Signing in on a device that already has a bowl merges it in, so nothing is lost
- 📜 **Make it yours.** Edit, remove or add chits; star ⭐ the hobbies you want more of
- 🫶 **No account needed to start.** Your bowl lives in your browser until you choose to sign in

## 🧺 Under the hood

| | |
|---|---|
| 🖼️ App | Next.js 16 · React 19 · TypeScript · Tailwind CSS v4 · Motion |
| 🧠 AI chits | Claude Haiku 5.5 via the Anthropic SDK, server-side only, Zod-validated structured output (~8 s and ~$0.0015 per brand-new hobby) |
| 🗄️ Data | Supabase Postgres with row-level security: a shared, server-only hobby cache, and per-user bowls each account can only see itself |
| 🔐 Accounts | Supabase Auth (Google + email magic link) · Supabase Realtime for live sync |
| 🚀 Hosting | Vercel, auto-deploys from `main` |
| 🧪 Tests | Vitest (52 tests) |

The curated library has **36 hobbies and 328 chits**, every one tagged by level, cost, solo-or-friends and home-or-out. When the library changes, existing bowls refresh themselves while keeping your edits, removals and history.

## 🏃 Run it locally

```bash
npm install
npm run dev
```

Then open http://localhost:3000. The curated library and local bowls work with no setup at all.

### Turning on AI chits and accounts

1. Create `.env.local` (gitignored, never commit it):

   ```bash
   ANTHROPIC_API_KEY=                     # console.anthropic.com → API keys (server-only)
   NEXT_PUBLIC_SUPABASE_URL=              # Supabase project URL
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=  # Supabase publishable key (safe in the browser)
   SUPABASE_SECRET_KEY=                   # Supabase secret key (server-only)
   ```

2. In the Supabase SQL Editor, run both migrations once, in order:
   - [`supabase/migrations/0001_m2_hobby_library.sql`](supabase/migrations/0001_m2_hobby_library.sql): shared hobby cache, lookups, generation log
   - [`supabase/migrations/0002_m3_accounts.sql`](supabase/migrations/0002_m3_accounts.sql): per-user bowls, done history, realtime

3. In Supabase → **Authentication → URL Configuration**, set the Site URL to your deployed URL and add `<your-url>/**` and `http://localhost:3000/**` to Redirect URLs.

4. *(Optional)* Google sign-in: create a Web OAuth client in Google Cloud with the redirect URI `https://<project-ref>.supabase.co/auth/v1/callback`, then enable the Google provider in Supabase with its client ID and secret. The "Continue with Google" button appears automatically once it's on.

Optional knobs: `HOBBY_BOWL_MODEL` (default `claude-haiku-5-5`), `HOBBY_BOWL_PER_HOUR` (10 new hobbies per visitor per hour), `HOBBY_BOWL_DAILY_CAP` (300 per day).

### Handy commands

```bash
npm test               # unit tests
npm run typecheck
npm run import-library # rebuild src/data/library.json from the source data + curation
npm run tag-library    # re-tag curated chits with Claude (one-off, ~$0.01), then review
```

## 🗺️ How it fits together

```
src/
  app/            pages: / · /start · /bowl · /bowl/manage · /account · /auth/callback
                  /privacy · /terms · /api/hobbies
  components/     Bowl, Chit, DrawStage, GuidePanel, HobbyInput, LevelPicker, Notice…
  domain/         pure logic: schemas, hobby matching, bowl building, levels, draw rules,
                  merging bowls on sign-in, stats
  repos/          LibraryRepo (curated + AI) and UserRepo (localStorage or Supabase)
  server/         server-only: Claude generator, link checker, Supabase admin, rate limits
  state/          AuthProvider and BowlProvider, the React glue
  lib/            browser Supabase client
scripts/          starter-library import, curation and tagging
supabase/         database migrations
```

The UI only talks to the `domain/` and `repos/` interfaces. Signed out, the bowl lives in `localStorage`; signed in, the same interface is backed by Supabase with a local cache, so the rest of the app never knows the difference.

## 🌱 Roadmap

- [x] **M1:** the core bowl: draw, filters, put-back, Did it!, guides, manage page
- [x] **M2 (core):** AI chits for any hobby, shared cache, link checks, rate limits, per-hobby levels
- [x] **M3:** accounts (Google + email link), live sync across devices, merge on sign-in
- [ ] **M2 (extras):** budget and solo-or-friends questions, combo chits ("Japanese + karaoke"), local chits for your city
- [ ] **M4:** progress page, monthly recaps, a little journal
- [ ] **M5:** share a chit, group bowls with friends

## 🔏 Privacy

Hobby Bowl stores as little as it can, shows no ads and sells nothing. Only the *name* of a new hobby is sent to Claude. Details: [Privacy](https://hobby-bowl.vercel.app/privacy) · [Terms](https://hobby-bowl.vercel.app/terms)

## 📄 License

[MIT](LICENSE): use it, remix it, build on it, just keep the copyright notice.

<div align="center">

---

made with 🥣 and too many hobbies

</div>
