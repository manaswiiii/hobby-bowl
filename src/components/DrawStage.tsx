"use client";

import { AnimatePresence, motion, useAnimationControls, useReducedMotion } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";
import { canPutBack, isLocked, poolFor, type Filter, PUT_BACKS } from "@/domain/draw";
import { hobbyLabel } from "@/domain/guide";
import type { DoneEntry } from "@/domain/schemas";
import { doneThisWeek, streak } from "@/domain/stats";
import { useBowl } from "@/state/BowlProvider";
import { BowlSvg } from "./BowlSvg";
import { ChitCard } from "./ChitCard";
import { Celebration } from "./Celebration";
import { FilterBar } from "./FilterBar";
import { GuidePanel } from "./GuidePanel";
import { Notice } from "./Notice";

const REVEAL_DELAY = 380;

/** The core experience: time filter → shake → chit → put back / Did it! / How do I start? */
export function DrawStage({ demo = false }: { demo?: boolean }) {
  const bowl = useBowl();
  const { data, current, info } = bowl;
  const reduce = useReducedMotion();
  const shake = useAnimationControls();
  const guideId = useId();

  const [filter, setFilter] = useState<Filter>("all");
  /** A freshly drawn chit stays hidden while the bowl shakes. */
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [guideOpen, setGuideOpen] = useState(false);
  const [celebrate, setCelebrate] = useState<DoneEntry | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  if (!data) return null;
  const session = data.session;
  const shown = current && current.id !== pendingId ? current : null;

  const reveal = (id: string) => {
    setGuideOpen(false);
    setPendingId(id);
    if (!reduce) void shake.start({ rotate: [0, -6, 5, -4, 3, 0], transition: { duration: 0.5 } });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setPendingId(null), reduce ? 0 : REVEAL_DELAY);
  };

  const onDraw = () => {
    setCelebrate(null);
    const c = bowl.draw(filter);
    if (c) reveal(c.id);
  };
  const onPutBack = () => {
    const c = bowl.putBack(filter);
    if (c) reveal(c.id);
  };
  const onDone = () => {
    const entry = bowl.markDone();
    setGuideOpen(false);
    setCelebrate(entry);
  };

  const pool = poolFor(data.chits, filter);
  const putBackLeft = canPutBack(session);
  const locked = isLocked(session);

  let rule = `Rule: you can put back up to ${PUT_BACKS} chits. After that, you do the next one you draw.`;
  if (celebrate) rule = "Nice! 🎉 Logged. Draw another whenever you're ready.";
  else if (locked) rule = "No more put-backs: this one's yours. 💪";
  else if (pool.length === 0) rule = "No chits for this filter. Try another one, or add your own.";

  const week = doneThisWeek(data.done).length;
  const days = streak(data.done);

  return (
    <div>
      <Notice />
      <FilterBar value={filter} onChange={setFilter} />

      <div className="relative flex h-[300px] items-end justify-center">
        <AnimatePresence>
          {shown && (
            <motion.div
              key={shown.id}
              className="absolute top-10 left-1/2 z-10 w-[min(92%,420px)]"
              style={{ x: "-50%" }}
              initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.3, y: 0, rotate: 0 }}
              animate={reduce ? { opacity: 1 } : { opacity: 1, scale: 1, y: -10, rotate: -1.5 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.3, y: 30, transition: { duration: 0.25 } }}
              transition={{ type: "spring", stiffness: 260, damping: 15, mass: 0.9 }}
            >
              <ChitCard category={shown.category} text={shown.text} hobby={hobbyLabel(shown, info)} />
            </motion.div>
          )}
        </AnimatePresence>
        <motion.div animate={shake} className="relative h-[150px] w-[280px] origin-bottom">
          <BowlSvg className="size-full" />
          {celebrate && <Burst key={celebrate.id} />}
        </motion.div>
      </div>

      <div aria-live="polite" className="sr-only">
        {shown ? `You drew: ${shown.text}. ${hobbyLabel(shown, info)}, ${shown.category}.` : ""}
      </div>

      <div className="mt-[22px] flex flex-wrap justify-center gap-2.5">
        <button type="button" className="btn-primary cursor-pointer" onClick={onDraw} disabled={!!current || pool.length === 0}>
          Draw a chit
        </button>
        <button type="button" className="btn-ghost cursor-pointer" onClick={onPutBack} disabled={!putBackLeft}>
          ↩︎ {current && session.putBacksLeft === 0 ? "No put-backs left" : `Put back (${session.putBacksLeft} left)`}
        </button>
        <button type="button" className="btn-ghost cursor-pointer" onClick={onDone} disabled={!current}>
          ✅ Did it!
        </button>
      </div>
      <p className="mt-3 min-h-[1.2em] text-center text-[.88rem] text-muted">{rule}</p>

      <div className="mt-1 flex justify-center">
        <button
          type="button"
          className="btn-ghost cursor-pointer"
          disabled={!current}
          aria-expanded={guideOpen}
          aria-controls={guideId}
          onClick={() => setGuideOpen((o) => !o)}
        >
          💡 How do I start?
        </button>
      </div>
      {current && guideOpen && <GuidePanel id={guideId} chit={current} info={info} />}

      {celebrate && (
        <Celebration
          key={celebrate.id}
          entry={celebrate}
          text={data.chits.find((c) => c.id === celebrate.userChitId)?.text ?? ""}
          onSave={(note) => bowl.addNote(celebrate.id, note)}
          onClose={() => setCelebrate(null)}
          allowNote={!demo}
        />
      )}

      <div className="mt-[26px] mb-2 flex flex-wrap justify-center gap-[18px] text-[.9rem] text-muted">
        <span>
          Done this week: <b className="text-lg text-ink">{week}</b>
        </span>
        <span>
          All-time: <b className="text-lg text-ink">{data.done.length}</b>
        </span>
        <span>
          Chits in bowl: <b className="text-lg text-ink">{pool.length}</b>
        </span>
        {days > 0 && (
          <span>
            Streak: <b className="text-lg text-ink">{days}🔥</b>
          </span>
        )}
      </div>
      {!demo && data.done.length > 0 && (
        <div className="text-center">
          <button
            type="button"
            className="cursor-pointer rounded-full px-3 py-1.5 text-[.85rem] font-bold text-muted hover:bg-card hover:text-ink"
            onClick={() => {
              if (!confirm("Reset your done marks? Your chits stay. Done this week, all-time and your streak go back to 0.")) return;
              setCelebrate(null);
              bowl.clearDone();
            }}
          >
            ↺ Reset done marks
          </button>
        </div>
      )}
    </div>
  );
}

const BURST_COLORS = ["var(--color-quick)", "var(--color-medium)", "var(--color-big)", "var(--color-wild)"];

/** Little paper chits that pop out of the bowl on "Did it!". */
function Burst() {
  const reduce = useReducedMotion();
  if (reduce) return null;
  return (
    <div aria-hidden className="pointer-events-none absolute top-4 left-1/2">
      {Array.from({ length: 14 }, (_, i) => {
        const angle = (Math.PI * (i + 0.5)) / 14; // upper half-circle
        const dist = 110 + (i % 3) * 30;
        return (
          <motion.span
            key={i}
            className="absolute block h-3 w-4 rounded-[2px]"
            style={{ background: BURST_COLORS[i % 4] }}
            initial={{ x: 0, y: 0, opacity: 1, rotate: 0 }}
            animate={{ x: -Math.cos(angle) * dist, y: [-Math.sin(angle) * dist, -Math.sin(angle) * dist + 60], opacity: 0, rotate: 200 + i * 40 }}
            transition={{ duration: 1.1, ease: "easeOut" }}
          />
        );
      })}
    </div>
  );
}
