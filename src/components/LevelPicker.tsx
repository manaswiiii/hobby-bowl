"use client";

import { HOBBY_LEVELS, LEVEL_LABELS, type HobbyLevel } from "@/domain/level";

/** Beginner · Intermediate · Expert segmented control. Tapping the active one clears it. */
export function LevelPicker({
  value,
  onChange,
  label,
  size = "md",
}: {
  value: HobbyLevel | undefined;
  onChange: (level: HobbyLevel | undefined) => void;
  /** Accessible name, e.g. "Your level in Sketching". */
  label: string;
  size?: "sm" | "md";
}) {
  return (
    <div role="group" aria-label={label} className="inline-flex shrink-0 rounded-full border-2 border-line bg-card p-0.5">
      {HOBBY_LEVELS.map((lv) => {
        const on = value === lv;
        return (
          <button
            key={lv}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(on ? undefined : lv)}
            className={`cursor-pointer rounded-full font-bold transition-colors ${size === "sm" ? "px-2.5 py-1 text-xs" : "px-3 py-1.5 text-[.85rem]"} ${
              on ? "bg-ink text-white" : "text-muted hover:text-ink"
            }`}
          >
            {LEVEL_LABELS[lv]}
          </button>
        );
      })}
    </div>
  );
}
