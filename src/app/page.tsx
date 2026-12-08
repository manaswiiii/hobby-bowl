import { Header } from "@/components/Header";
import { DemoBowl, HeroCta, LandingNav } from "./landing-client";

const STEPS = [
  { emoji: "✍️", title: "Type your hobbies", body: "Guitar, Korean, Lego, birdwatching. Anything you keep meaning to get into." },
  { emoji: "🥣", title: "Get your bowl", body: "Each hobby becomes a handful of specific, doable chits for 15 minutes, an hour or an afternoon." },
  { emoji: "🎲", title: "Draw one and do it", body: "Pick how much time you've got and draw. Three put-backs allowed, then it's yours." },
];

export default function Home() {
  return (
    <main className="mx-auto max-w-[720px] px-4 pt-7 pb-16 sm:px-[18px]">
      <Header nav={<LandingNav />} />
      <section className="text-center">
        <p className="mx-auto max-w-[34ch] font-display text-[1.6rem] leading-snug font-semibold text-balance">
          Too many hobbies, never sure where to start?
        </p>
        <p className="mx-auto mt-3 max-w-[48ch] text-muted">
          Hobby Bowl turns your list of &ldquo;someday&rdquo; hobbies into little paper chits. Draw one, do it, feel great.
          No more deciding.
        </p>
        <div className="mt-6">
          <HeroCta />
        </div>
      </section>

      <ol className="mt-12 grid gap-3 sm:grid-cols-3">
        {STEPS.map((s, i) => (
          <li key={s.title} className="panel p-4">
            <div className="text-2xl" aria-hidden>
              {s.emoji}
            </div>
            <h2 className="mt-1 font-display text-lg font-semibold">
              <span className="sr-only">Step {i + 1}: </span>
              {s.title}
            </h2>
            <p className="mt-1 text-[.95rem] text-muted">{s.body}</p>
          </li>
        ))}
      </ol>

      <section className="mt-14" aria-labelledby="demo-h">
        <h2 id="demo-h" className="text-center font-display text-2xl font-semibold">
          Try a demo bowl
        </h2>
        <p className="mt-1 mb-6 text-center text-muted">
          Sketching, Lego, Japanese, stargazing, karaoke and reading. Go on, draw one.
        </p>
        <DemoBowl />
      </section>

      <section className="mt-14 text-center">
        <h2 className="font-display text-2xl font-semibold">Ready for your own?</h2>
        <p className="mt-1 mb-5 text-muted">Saved in this browser — sign in to sync across devices</p>
        <HeroCta />
      </section>
    </main>
  );
}
