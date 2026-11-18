"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, type ReactNode } from "react";
import { AccountLink } from "@/components/AccountLink";
import { Dot } from "@/components/FilterBar";
import { GuidePanel } from "@/components/GuidePanel";
import { Header } from "@/components/Header";
import { HobbyInput } from "@/components/HobbyInput";
import { LevelPicker } from "@/components/LevelPicker";
import { Notice } from "@/components/Notice";
import { activeChits } from "@/domain/buildBowl";
import { hobbyLabel, type HobbyInfo } from "@/domain/guide";
import { CATEGORY_IDS, type CategoryId, type UserChit } from "@/domain/schemas";
import { doneThisWeek, hobbyStats } from "@/domain/stats";
import { categories } from "@/repos";
import { useAuth } from "@/state/AuthProvider";
import { useBowl } from "@/state/BowlProvider";
import { WhenReady } from "../redirect";

export default function ManagePage() {
  return (
    <main className="mx-auto max-w-[720px] px-4 pt-7 pb-16 sm:px-[18px]">
      <Header
        sub="Your hobbies and every chit in your bowl."
        nav={
          <>
            <Link href="/bowl" className="hover:text-ink">
              ← Back to drawing
            </Link>
            <AccountLink />
          </>
        }
      />
      <WhenReady>
        <ManageContent />
      </WhenReady>
    </main>
  );
}

function ManageContent() {
  const bowl = useBowl();
  const data = bowl.data!;
  const [view, setView] = useState<"color" | "hobby">("color");
  const active = activeChits(data.chits);
  const removedCount = data.chits.length - active.length;
  const doneIds = useMemo(() => new Set(doneThisWeek(data.done).map((d) => d.userChitId)), [data.done]);

  return (
    <>
      <Notice />
      <HobbiesPanel />

      <Section title={`📜 See all chits (${active.length})`} open>
        <div className="mb-2 flex gap-2" role="group" aria-label="Group chits">
          {(["color", "hobby"] as const).map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              onClick={() => setView(v)}
              className={`pill min-h-9 cursor-pointer py-1 text-sm ${view === v ? "border-ink bg-ink text-white" : ""}`}
            >
              By {v}
            </button>
          ))}
        </div>
        {view === "color"
          ? CATEGORY_IDS.map((cat) => {
              const items = active.filter((c) => c.category === cat);
              if (!items.length) return null;
              return (
                <Group key={cat} title={<><Dot color={categories[cat].color} />{categories[cat].label} ({items.length})</>}>
                  {items.map((c) => <ChitRow key={c.id} chit={c} done={doneIds.has(c.id)} />)}
                </Group>
              );
            })
          : byHobby(active, bowl.info).map(([label, items]) => (
              <Group key={label} title={`${label} (${items.length})`}>
                {items.map((c) => <ChitRow key={c.id} chit={c} done={doneIds.has(c.id)} showCategory />)}
              </Group>
            ))}
        <p className="pb-3 text-[.85rem] text-muted">
          Tap a chit to see its &ldquo;how to start&rdquo; guide. ✎ edits it, ✕ removes it for good. Crossed-out ones
          are done this week.
        </p>
      </Section>

      <Section title="➕ Add your own chit">
        <AddChit />
      </Section>

      {removedCount > 0 && (
        <Section title={`🗑️ Removed chits (${removedCount})`}>
          <div className="flex flex-wrap items-center gap-3 pb-4">
            <p className="text-[.95rem] text-muted">Removed chits stay out of your bowl, even when you add hobbies.</p>
            <button type="button" className="btn-ghost cursor-pointer" onClick={bowl.restoreRemoved}>
              Restore all {removedCount}
            </button>
          </div>
        </Section>
      )}

      <Section title="🔁 Reset">
        <ResetPanel />
      </Section>
    </>
  );
}

function byHobby(chits: UserChit[], info: Record<string, HobbyInfo>): [string, UserChit[]][] {
  const groups = new Map<string, UserChit[]>();
  for (const c of chits) {
    const label = hobbyLabel(c, info);
    groups.set(label, [...(groups.get(label) ?? []), c]);
  }
  return [...groups].sort(([a], [b]) => (a === "Wildcard" ? 1 : b === "Wildcard" ? -1 : a.localeCompare(b)));
}

function Section({ title, open, children }: { title: string; open?: boolean; children: ReactNode }) {
  return (
    <details open={open} className="panel mt-4 px-4">
      <summary className="cursor-pointer py-3 font-extrabold">{title}</summary>
      {children}
    </details>
  );
}

function Group({ title, children }: { title: ReactNode; children: ReactNode }) {
  return (
    <div>
      <h3 className="mt-3.5 mb-1.5 font-display text-[1.05rem] font-semibold">{title}</h3>
      <ul className="mb-2">{children}</ul>
    </div>
  );
}

function ChitRow({ chit, done, showCategory }: { chit: UserChit; done: boolean; showCategory?: boolean }) {
  const bowl = useBowl();
  const [mode, setMode] = useState<"idle" | "guide" | "edit">("idle");
  const [text, setText] = useState(chit.text);
  const [cat, setCat] = useState<CategoryId>(chit.category);
  const label = hobbyLabel(chit, bowl.info);

  if (mode === "edit") {
    return (
      <li className="border-b border-dashed border-line py-2">
        <form
          className="flex flex-wrap gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            bowl.editChit(chit.id, { text, category: cat });
            setMode("idle");
          }}
        >
          <label className="sr-only" htmlFor={`edit-${chit.id}`}>Chit text</label>
          <input id={`edit-${chit.id}`} className="field min-w-0 flex-[1_1_220px]" value={text} maxLength={160} onChange={(e) => setText(e.target.value)} autoFocus />
          <CategorySelect value={cat} onChange={setCat} />
          <button type="submit" className="btn-ghost min-h-10 cursor-pointer py-1.5" disabled={!text.trim()}>Save</button>
          <button type="button" className="min-h-10 cursor-pointer px-2 text-muted" onClick={() => { setText(chit.text); setCat(chit.category); setMode("idle"); }}>Cancel</button>
        </form>
      </li>
    );
  }

  return (
    <li className="border-b border-dashed border-line py-[7px] text-[.95rem]">
      <div className="flex items-center gap-2">
        {showCategory && <Dot color={categories[chit.category].color} />}
        <button
          type="button"
          aria-expanded={mode === "guide"}
          onClick={() => setMode(mode === "guide" ? "idle" : "guide")}
          className={`min-w-0 flex-1 cursor-pointer text-left hover:underline ${done ? "text-muted line-through" : ""}`}
        >
          {chit.text}
          {done && <span className="sr-only"> (done this week)</span>}
        </button>
        {!showCategory && <span className="hidden shrink-0 text-[.8rem] whitespace-nowrap text-muted sm:inline">{label}</span>}
        <button type="button" className="size-8 shrink-0 cursor-pointer rounded-full text-muted hover:bg-cream hover:text-ink" aria-label={`Edit “${chit.text}”`} onClick={() => setMode("edit")}>✎</button>
        <button type="button" className="size-8 shrink-0 cursor-pointer rounded-full text-muted hover:bg-cream hover:text-ink" aria-label={`Remove “${chit.text}”`} onClick={() => bowl.removeChit(chit.id)}>✕</button>
      </div>
      {!showCategory && <p className="text-[.8rem] text-muted sm:hidden">{label}</p>}
      {mode === "guide" && <GuidePanel chit={chit} info={bowl.info} compact />}
    </li>
  );
}

function CategorySelect({ value, onChange }: { value: CategoryId; onChange: (c: CategoryId) => void }) {
  return (
    <select aria-label="Category" className="field" value={value} onChange={(e) => onChange(e.target.value as CategoryId)}>
      {CATEGORY_IDS.map((c) => (
        <option key={c} value={c}>
          {categories[c].label}
          {c !== "wild" ? ` · ${categories[c].time}` : ""}
        </option>
      ))}
    </select>
  );
}

function HobbiesPanel() {
  const bowl = useBowl();
  const data = bowl.data!;
  const [busy, setBusy] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);
  const stats = hobbyStats(data.profile.hobbies, data.chits, data.done);
  const counts = new Map<string, number>();
  for (const c of activeChits(data.chits)) for (const k of c.hobbyKeys) counts.set(k, (counts.get(k) ?? 0) + 1);

  return (
    <section className="panel px-4 pb-4" aria-labelledby="hobbies-h">
      <h2 id="hobbies-h" className="py-3 font-extrabold">
        🎯 Your hobbies ({data.profile.hobbies.length})
      </h2>
      <ul className="flex flex-col">
        {stats.map(({ hobby, count, lastDone }) => (
          <li key={hobby.key} className="flex flex-wrap items-center gap-x-2 gap-y-1.5 border-b border-dashed border-line py-2">
            <span aria-hidden>{bowl.info[hobby.key]?.emoji ?? "✨"}</span>
            <span className="font-bold">{hobby.name}</span>
            {hobby.source === "fallback" && (
              <span className="rounded-full bg-wild-bg px-2 py-0.5 text-xs">✨ AI chits on the way</span>
            )}
            {hobby.source === "generated" && <span className="rounded-full bg-wild-bg px-2 py-0.5 text-xs">✨ AI-written</span>}
            <span className="ml-auto flex flex-wrap items-center justify-end gap-1">
              <LevelPicker
                size="sm"
                label={`Your level in ${hobby.name}`}
                value={hobby.level}
                onChange={(lv) => void bowl.setHobbyLevel(hobby.key, lv)}
              />
              <span className="text-[.8rem] text-muted">
                {counts.get(hobby.key) ?? 0} chits · {count ? `done ${count}×${lastDone ? `, last ${ago(lastDone)}` : ""}` : "not tried yet"}
              </span>
              <button
                type="button"
                aria-pressed={!!hobby.focus}
                title="Focus: draw this hobby a bit more often"
                aria-label={`Focus on ${hobby.name}`}
                onClick={() => void bowl.toggleFocus(hobby.key)}
                className={`size-8 cursor-pointer rounded-full hover:bg-cream ${hobby.focus ? "text-medium" : "text-line"}`}
              >
                ★
              </button>
              <button
                type="button"
                aria-label={`Remove hobby ${hobby.name}`}
                className="size-8 cursor-pointer rounded-full text-muted hover:bg-cream hover:text-ink disabled:opacity-35"
                disabled={data.profile.hobbies.length <= 1}
                onClick={() => {
                  if (confirm(`Remove ${hobby.name} and its chits from your bowl?`)) void bowl.removeHobby(hobby.key);
                }}
              >
                ✕
              </button>
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-[.8rem] text-muted">
        ★ = focus: drawn a bit more often. Level: beginners get first steps, experts get stretch goals; changing it swaps
        that hobby&apos;s chits (your own chits and removals stay).
      </p>
      {addError && (
        <p role="alert" className="mt-2 text-[.9rem] text-big">
          {addError}
        </p>
      )}
      <div className="mt-4">
        <HobbyInput
          label={busy ? "Adding…" : "Add a hobby"}
          placeholder="e.g. pottery, French, skating…"
          chips={[]}
          hideChips
          onChange={async (chips) => {
            if (!chips.length || busy) return;
            setBusy(true);
            setAddError(null);
            try {
              const { rejected } = await bowl.addHobbies(chips.map((c) => c.name));
              if (rejected.length) setAddError(rejected.map((r) => `“${r.input}”: ${r.reason}`).join(" "));
            } finally {
              setBusy(false);
            }
          }}
        />
      </div>
    </section>
  );
}

function ago(d: Date): string {
  const days = Math.floor((Date.now() - d.getTime()) / 86_400_000);
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 14) return `${days} days ago`;
  return `${Math.floor(days / 7)} weeks ago`;
}

function AddChit() {
  const bowl = useBowl();
  const hobbies = bowl.data!.profile.hobbies;
  const [text, setText] = useState("");
  const [hobby, setHobby] = useState<string>(hobbies[0]?.key ?? "_other");
  const [other, setOther] = useState("");
  const [cat, setCat] = useState<CategoryId>("quick");
  const [added, setAdded] = useState(false);

  return (
    <form
      className="pb-4"
      onSubmit={(e) => {
        e.preventDefault();
        bowl.addCustomChit({ text, category: cat, ...(hobby === "_other" ? { label: other || "Custom" } : { hobbyKey: hobby }) });
        setText("");
        setAdded(true);
      }}
    >
      <div className="flex flex-wrap gap-2 py-1.5">
        <label className="sr-only" htmlFor="new-chit">New chit</label>
        <input id="new-chit" className="field min-w-0 flex-[1_1_220px]" placeholder="e.g. Try a new café and sketch it" value={text} maxLength={160} onChange={(e) => { setText(e.target.value); setAdded(false); }} />
        <select aria-label="Hobby" className="field" value={hobby} onChange={(e) => setHobby(e.target.value)}>
          {hobbies.map((h) => (
            <option key={h.key} value={h.key}>{h.name}</option>
          ))}
          <option value="_other">Other…</option>
        </select>
        {hobby === "_other" && (
          <input aria-label="Hobby name" className="field min-w-0 flex-[0_1_160px]" placeholder="Hobby name" value={other} onChange={(e) => setOther(e.target.value)} />
        )}
        <CategorySelect value={cat} onChange={setCat} />
        <button type="submit" className="btn-ghost cursor-pointer" disabled={!text.trim()}>Add</button>
      </div>
      <p className="text-[.85rem] text-muted" aria-live="polite">
        {added ? "Added to your bowl ✓" : "Chits you add or remove are saved in this browser only."}
      </p>
    </form>
  );
}

function ResetPanel() {
  const bowl = useBowl();
  const auth = useAuth();
  const router = useRouter();
  return (
    <div className="flex flex-wrap gap-2 pt-1.5 pb-4">
      <button
        type="button"
        className="btn-ghost cursor-pointer"
        onClick={() => confirm("Clear all “done” marks and your history?") && bowl.clearDone()}
      >
        Clear &ldquo;done&rdquo; marks
      </button>
      <button
        type="button"
        className="btn-ghost cursor-pointer"
        onClick={async () => {
          if (!confirm(`Start over? This deletes your bowl, custom chits and history${auth.status === "signedIn" ? " from your account, on every device" : " from this browser"}.`)) return;
          await bowl.resetAll();
          router.replace("/start");
        }}
      >
        Start over
      </button>
    </div>
  );
}
