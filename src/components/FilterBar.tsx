"use client";

import type { Filter } from "@/domain/draw";
import { categories } from "@/repos";

const OPTIONS: { id: Filter; label: string }[] = [
  { id: "all", label: "🎲 Anything" },
  { id: "quick", label: `Quick · ${categories.quick.time}` },
  { id: "medium", label: `Medium · ${categories.medium.time}` },
  { id: "big", label: `Big · ${categories.big.time}` },
];

export function FilterBar({ value, onChange }: { value: Filter; onChange: (f: Filter) => void }) {
  return (
    <div role="group" aria-label="How much time have you got?" className="mb-[22px] flex flex-wrap justify-center gap-2">
      {OPTIONS.map((o) => {
        const on = o.id === value;
        return (
          <button
            key={o.id}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(o.id)}
            className={`pill cursor-pointer ${on ? "border-ink bg-ink text-white" : ""}`}
          >
            {o.id !== "all" && <Dot color={categories[o.id].color} />}
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export function Dot({ color }: { color: string }) {
  return <span aria-hidden className="mr-1.5 inline-block size-2.5 rounded-full align-middle" style={{ background: color }} />;
}
