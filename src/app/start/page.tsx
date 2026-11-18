"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FillingBowl } from "@/components/FillingBowl";
import { Header } from "@/components/Header";
import { HobbyInput, toChip, type HobbyChip } from "@/components/HobbyInput";
import { LevelPicker } from "@/components/LevelPicker";
import type { HobbyLevel } from "@/domain/level";
import { useAuth } from "@/state/AuthProvider";
import { BowlProvider, useBowl } from "@/state/BowlProvider";

const POPULAR = ["Sketching", "Guitar", "Japanese", "Lego", "Reading", "Dance", "Stargazing", "Puzzle games", "Exploring", "Gym", "Karaoke", "Making games"]
  .map(toChip)
  .filter((c): c is HobbyChip => !!c);

const MIN_ANIMATION_MS = 1600;

export default function StartPage() {
  return (
    <BowlProvider>
      <Onboarding />
    </BowlProvider>
  );
}

function Onboarding() {
  const bowl = useBowl();
  const auth = useAuth();
  const router = useRouter();
  const [chips, setChips] = useState<HobbyChip[]>([]);
  const [filling, setFilling] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [levels, setLevels] = useState<Record<string, HobbyLevel | undefined>>({});

  const toggle = (chip: HobbyChip) =>
    setChips((cs) => (cs.some((c) => c.key === chip.key) ? cs.filter((c) => c.key !== chip.key) : [...cs, chip]));

  const submit = async () => {
    if (!chips.length) return;
    setFilling(true);
    setError(null);
    try {
      const [{ rejected }] = await Promise.all([bowl.create(chips.map((c) => c.name), chips.map((c) => levels[c.key])), new Promise((r) => setTimeout(r, MIN_ANIMATION_MS))]);
      if (rejected.length) {
        const bad = new Set(rejected.map((r) => r.input));
        setChips((cs) => cs.filter((c) => !bad.has(c.name)));
        setError(rejected.map((r) => `“${r.input}”: ${r.reason}`).join(" "));
        setFilling(false);
        return;
      }
      router.push("/bowl");
    } catch (e) {
      console.error(e);
      setError("Something went wrong filling your bowl. Please try again.");
      setFilling(false);
    }
  };

  const unknown = chips.filter((c) => !c.known);

  return (
    <main className="mx-auto max-w-[620px] px-4 pt-7 pb-16 sm:px-[18px]">
      <Header sub="What are you into, or want to get into?" />

      {filling ? (
        <FillingBowl hobbies={chips.map((c) => c.name)} writing={unknown.map((c) => c.name)} />
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
        >
          {bowl.status === "ready" && (
            <p className="panel mb-5 px-4 py-3 text-[.95rem]">
              You already have a bowl. Making a new one replaces it.{" "}
              <Link href="/bowl/manage" className="font-bold underline">
                Edit your hobbies instead
              </Link>
            </p>
          )}

          <div className="panel p-4 sm:p-5">
            <HobbyInput chips={chips} onChange={setChips} />
            <p className="mt-2 text-sm text-muted">Add as many as you like. Anything goes.</p>

            <h2 className="mt-5 mb-2 text-sm font-extrabold text-muted uppercase tracking-wider">Popular picks</h2>
            <div className="flex flex-wrap gap-2">
              {POPULAR.map((p) => {
                const on = chips.some((c) => c.key === p.key);
                return (
                  <button
                    type="button"
                    key={p.key}
                    aria-pressed={on}
                    onClick={() => toggle(p)}
                    className={`pill cursor-pointer gap-1.5 ${on ? "border-ink bg-ink text-white" : ""}`}
                  >
                    <span aria-hidden>{on ? "✓" : p.emoji}</span> {p.name}
                  </button>
                );
              })}
            </div>
          </div>

          {chips.length > 0 && (
            <section className="panel mt-4 p-4 sm:p-5" aria-labelledby="levels-h">
              <h2 id="levels-h" className="font-extrabold">
                How into each one? <span className="font-semibold text-muted">(optional)</span>
              </h2>
              <p className="mt-0.5 mb-3 text-sm text-muted">
                Beginners get first steps, experts get stretch goals. Skip it to get a bit of everything.
              </p>
              <ul className="flex flex-col">
                {chips.map((c) => (
                  <li key={c.key} className="flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-line py-2 last:border-0">
                    <span className="font-bold">
                      <span aria-hidden>{c.emoji ?? "✨"}</span> {c.name}
                    </span>
                    <LevelPicker
                      label={`Your level in ${c.name}`}
                      value={levels[c.key]}
                      onChange={(lv) => setLevels((l) => ({ ...l, [c.key]: lv }))}
                    />
                  </li>
                ))}
              </ul>
            </section>
          )}

          {unknown.length > 0 && (
            <p className="mt-4 rounded-xl bg-wild-bg px-4 py-3 text-[.92rem]">
              ✨ <b>{unknown.map((c) => c.name).join(", ")}</b> {unknown.length === 1 ? "isn't" : "aren't"} in our curated
              library yet, so AI will write fresh chits for {unknown.length === 1 ? "it" : "them"}. They pop into your bowl a few
              seconds after it opens.
            </p>
          )}
          {error && (
            <p role="alert" className="mt-4 text-big">
              {error}
            </p>
          )}

          <div className="mt-6 text-center">
            <button type="submit" className="btn-primary cursor-pointer" disabled={!chips.length}>
              Fill my bowl ({chips.length} {chips.length === 1 ? "hobby" : "hobbies"})
            </button>
            <p className="mt-3 text-sm text-muted">
              {auth.status === "signedIn" ? (
                "Saved to your account and synced across your devices."
              ) : (
                <>
                  Saved in this browser —{" "}
                  <Link href="/account" className="font-bold underline">
                    sign in
                  </Link>{" "}
                  to sync across devices. No account needed to start.
                </>
              )}
            </p>
          </div>
        </form>
      )}
    </main>
  );
}
