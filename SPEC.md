# Hobby Bowl — Product Spec (general website)

> Project files: `SPEC.md` (this file), `hobby-bowl-data.json` (starter library: 216 chits, 37 hobby guides) and `prototype.html` (a working single-user prototype of the core experience).

---

## 1. The idea

Lots of people have a long list of hobbies they "want to get into" and never do, because deciding *what* to do takes more energy than doing it.

**Hobby Bowl** is a website where **anyone** types in their hobbies, answers a few quick questions about their life, and gets a **personal bowl of chits**. Each chit is a specific, doable activity matched to how much time they have (not "sketching" but "Blind contour: draw someone across the room without looking at the paper"). They pick how much time they've got, draw a random chit, and do it. Every chit has a **"How do I start?"** guide with a 3-step plan and resource links.

The magic is **personalization**: two people who both enter "guitar" get different chits depending on their level, goals, location, budget and what else they're into (e.g. guitar + Japanese → "Learn to sing an anime opening").

## 2. Goals

- **Zero decision fatigue:** one tap → one concrete thing to do.
- **Works for any hobby:** from "electric guitar" to "birdwatching" to "sourdough".
- **Personal:** chits fit each user's level, time, budget, location and goals.
- **Easy to start:** every chit has a starter plan + links.
- **Feels rewarding:** logs, streaks, recaps; variety across all hobbies.

**Non-goals for v1:** social feed, payments, native mobile apps.

## 3. Users & example persona

- Busy students and young professionals with many interests and little structure.
- **Example persona (the founder):** USC CS student in LA, gym daily, wants to rotate through ~35 hobbies (music, languages, sketching, Lego, CS research, dance, exploring LA…). The starter library in `hobby-bowl-data.json` was written for this persona and shows the quality bar for generated content.

## 4. How personalization works

### 4.1 Onboarding (≈2 minutes, all skippable except hobbies)
1. **Your hobbies:** free-text chips with autocomplete from the library ("guitar", "learning Korean", "Lego"…). Any text allowed.
2. **For each hobby (optional quick taps):** level (never tried / beginner / some experience / experienced) and goal (relax / improve / social / create something).
3. **Your week:** how much free time on typical weekdays vs weekends; which daily habits you want tracked separately (e.g. gym, practice 15 min).
4. **Your world:** city (optional, for local suggestions: "Koreatown noraebang", "Griffith Observatory"); budget comfort (free only / some spending ok); usually at home / on campus / out.
5. **Vibe:** solo vs with friends preference; energy (introvert/extrovert-ish slider).

### 4.2 Building the bowl
For each hobby the user entered:
1. **Normalize** it to a canonical hobby key (e.g. "elec guitar", "electric guitar" → `electric-guitar`). Use library aliases first, then the LLM to map/name new ones.
2. **Library hit:** take curated chits + guide for that hobby, filter/adjust by level and budget.
3. **Library miss:** **generate** with an LLM (server-side) → ~6–10 chits across quick/medium/big + one guide (why, 3 steps, links). Validate the JSON against a schema, then **cache** it in a shared generated-library so the next user who enters the same hobby gets it instantly (later reviewed/curated).
4. **Cross-hobby combos:** generate a few chits that combine 2 of the user's hobbies (e.g. Exploring + Sketching, Japanese + Karaoke).
5. **Localize:** if a city is given, generate a handful of local "Big" chits (places, events), clearly marked as suggestions to verify.
6. Add **wildcards** (generic, from the library).

Users can **edit, remove, add, and "regenerate more like this"** on any chit.

### 4.3 LLM generation rules (prompt requirements)
- Output strict JSON matching the schemas in §5.
- Every chit: starts with a verb, ≤ 120 chars, specific and doable within its time category, no gear purchases required for quick/medium chits.
- Respect level (beginner chits for beginners), budget (free if "free only"), and solo/social preference.
- Guides: one-line "why", exactly 3 steps, 2–4 links to well-known free resources. **Links must be validated** (HEAD request; drop broken ones) — never show unverified links.
- Safety: no dangerous activities, no medical/financial advice; filter hobby inputs that are harmful.
- Use the starter library as **few-shot examples** for tone and specificity.

## 5. Data model

```ts
type CategoryId = "quick" | "medium" | "big" | "wild";

interface Category {          // fixed, from hobby-bowl-data.json
  label: string; time: string; color: string; bg: string; nudge: string;
}

interface Hobby {             // shared library entry (curated or generated)
  key: string;                // "electric-guitar"
  name: string;               // "Electric guitar"
  aliases: string[];
  source: "curated" | "generated";
  guide: Guide;
  chits: LibraryChit[];
  reviewed: boolean;
}

interface Guide {
  why: string;
  steps: string[];            // 3
  links: { label: string; url: string }[];
}

interface LibraryChit {
  id: string;
  category: CategoryId;
  text: string;
  level?: "any" | "beginner" | "intermediate" | "advanced";
  cost?: "free" | "low" | "paid";
  setting?: "home" | "campus" | "out" | "anywhere";
  social?: "solo" | "friends" | "either";
}

interface UserProfile {
  id: string;
  hobbies: { key: string; level?: string; goal?: string; focus?: boolean }[];
  dailyHabits: string[];
  city?: string;
  budget: "free" | "some";
  social: "solo" | "friends" | "either";
  freeTime: { weekday: string; weekend: string };
}

interface UserChit {          // the user's personal bowl
  id: string;
  hobbyKeys: string[];        // 1+ (combos have 2)
  category: CategoryId;
  text: string;
  guideKeys: string[];
  origin: "library" | "generated" | "combo" | "local" | "custom";
  removed?: boolean;          // soft delete
}

interface DoneEntry { userChitId: string; doneAt: string; note?: string; photoUrl?: string; }
```

**Starter library mapping:** in `hobby-bowl-data.json`, each chit has a `hobby` label and `guideKeys`; `guides` is keyed by hobby name. Import script should turn each guide key into a `Hobby` with its chits (chits with 2+ guideKeys become combo examples).

## 6. Core features (MVP)

**Public**
- Landing page: what it is, a live demo bowl (using the starter library), "Make my bowl" CTA.

**Onboarding** (§4.1) → bowl generated (§4.2) with a fun "filling your bowl…" animation.

**The Bowl (main screen)**
1. Time filter: Anything / Quick / Medium / Big (wildcards always included).
2. Draw: bowl shake → chit pops out (colored top border, category tag, text, hobby name).
3. Draw logic: never the same chit twice in a row; prefer chits not done this week; light weighting toward hobbies not done recently and toward "focus" hobbies.
4. Put-back rule: one put-back per cycle, then the next chit is locked ("this one's yours 💪"); resets after "Did it!".
5. "Did it!": logs it, celebration, optional quick note.
6. 💡 How do I start?: category nudge + per-hobby why / 3 steps / link pills.

**My Bowl (manage)**
- All chits grouped by color and by hobby; tap to see guide; remove; edit; add your own; "generate more for this hobby"; add/remove hobbies (adding one generates its chits).

**Progress**
- Done this week / all time; per-hobby counts and "haven't touched in a while" list; simple streak.

**Accounts**
- Try without an account (local storage); sign up (email magic link / Google) to save and sync. Migrate local data on signup.

## 7. Design

- Warm, cozy, paper-craft vibe (see `prototype.html` for the exact look).
- Colors: cream `#fbf6ee`, ink `#2b2420`, muted `#7a6e66`, card `#fffdf9`, border `#eadfd2`; categories green `#5fae7e`, yellow `#e2b33d`, red `#e0664f`, purple `#8b6fd6`.
- Fonts: Fraunces (headings, chit text) + Nunito (UI).
- SVG wooden bowl with colored paper chits; springy chit pop-in with slight tilt.
- Mobile-first, big thumb-friendly buttons; accessible (keyboard, aria, contrast, reduced-motion).

## 8. Tech stack (suggested)

- **Next.js (App Router) + TypeScript + Tailwind**, Framer Motion for animations.
- **Supabase** (Postgres + Auth + Storage) for users, bowls, done log, shared hobby library.
- **LLM generation:** Anthropic Claude API called from a server route only (API key never in the browser). Zod schemas to validate output. Rate-limit per user; cache generated hobbies in the shared library.
- Link checker: server job that validates generated URLs before saving.
- Deploy on Vercel. PWA for "install on phone".
- Seed script: import `hobby-bowl-data.json` into the library tables.

## 9. Milestones

1. **M1 — Core bowl, no accounts:** onboarding (hobbies only) → bowl built from the starter library (library hits only; unknown hobbies get a "coming soon" generic set). Draw, filters, put-back, Did it!, guides, manage chits. Local storage. Match the prototype's look.
2. **M2 — AI personalization:** LLM generation for unknown hobbies, level/budget/social/city personalization, combos, link validation, shared cache.
3. **M3 — Accounts & sync:** Supabase auth, migrate local data, multi-device.
4. **M4 — Progress & journal:** stats, streaks, monthly recap, daily habits checklist, notes/photos timeline.
5. **M5 — Social & growth:** share a chit, invite a friend, shared group bowls, badges, curated library admin page.

## 10. Acceptance checks (M1–M2)

- A new user can go from landing → bowl in under 2 minutes.
- Entering a library hobby ("Lego") gives its curated chits; an unknown hobby ("birdwatching") gives ≥6 generated chits across ≥2 categories plus a guide.
- Beginner level never yields advanced-only chits; "free only" never yields paid chits.
- Draw never repeats the previous chit; "Quick" filter only draws green + purple.
- After one put-back, the button is disabled until "Did it!".
- Removed chits stay removed after reload and after adding new hobbies.
- Every guide has exactly 3 steps; every shown link has passed validation.
- API key never reaches the client; generation is rate-limited.
- Looks good at 375px and on desktop.

## 11. Open questions

- Should generated hobbies go live in the shared library immediately or after review?
- Free tier limits on AI generation (e.g. 10 hobbies free)?
- Should local "Big" chits pull real events (an events API) or stay generic?

