"use client";

import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import type { DoneEntry } from "@/domain/schemas";

const CHEERS = ["Look at you go!", "That's one more than yesterday.", "Small steps, big hobbies.","Future you says thanks.", "Chit happens. And you did it."];

/** Shown after "Did it!": a little cheer plus an optional quick note. */
export function Celebration({
  entry,
  text,
  onSave,
  onClose,
  allowNote = true,
}: {
  entry: DoneEntry;
  text: string;
  onSave: (note: string) => void;
  onClose: () => void;
  allowNote?: boolean;
}) {
  const reduce = useReducedMotion();
  const [note, setNote] = useState(entry.note ?? "");
  const [saved, setSaved] = useState(false);
  const [cheer] = useState(() => CHEERS[Math.floor(Math.random() * CHEERS.length)]);

  return (
    <motion.section
      aria-label="Logged"
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="panel mt-[18px] border-l-8 border-l-quick px-5 py-4"
    >
      <div className="flex items-start gap-3">
        <span className="text-3xl" aria-hidden>
          🎉
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-xl font-semibold">{cheer}</h3>
          <p className="text-muted">
            Logged: <span className="text-ink">{text}</span>
          </p>
        </div>
        <button type="button" onClick={onClose} className="cursor-pointer p-1 text-muted hover:text-ink" aria-label="Close">
          ✕
        </button>
      </div>
      {allowNote &&
        (saved ? (
          <p className="mt-3 text-sm text-muted">📝 Note saved.</p>
        ) : (
          <form
            className="mt-3 flex flex-wrap gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (!note.trim()) return;
              onSave(note);
              setSaved(true);
            }}
          >
            <label htmlFor={`note-${entry.id}`} className="sr-only">
              Quick note (optional)
            </label>
            <input
              id={`note-${entry.id}`}
              className="field min-w-0 flex-[1_1_220px]"
              placeholder="Quick note? (optional) e.g. drew the café across the street"
              value={note}
              maxLength={280}
              onChange={(e) => setNote(e.target.value)}
            />
            <button type="submit" className="btn-ghost cursor-pointer" disabled={!note.trim()}>
              Save note
            </button>
          </form>
        ))}
    </motion.section>
  );
}
