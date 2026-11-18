"use client";

import { motion, useReducedMotion } from "motion/react";
import { BowlSvg } from "./BowlSvg";

const COLORS = ["var(--color-quick)", "var(--color-medium)", "var(--color-big)", "var(--color-wild)", "var(--color-card)"];

/** "Filling your bowl…": chits drop in, one per hobby (and then some). */
export function FillingBowl({ hobbies, writing = [] }: { hobbies: string[]; writing?: string[] }) {
  const reduce = useReducedMotion();
  const drops = Array.from({ length: Math.min(18, Math.max(8, hobbies.length * 3)) }, (_, i) => i);
  return (
    <div role="status" className="flex flex-col items-center py-10 text-center">
      <div className="relative h-[260px] w-[280px]">
        {!reduce &&
          drops.map((i) => (
            <motion.span
              key={i}
              aria-hidden
              className="absolute block h-[18px] w-[22px] rounded-[3px] shadow-sm"
              style={{ background: COLORS[i % COLORS.length], left: 60 + ((i * 37) % 150) }}
              initial={{ y: -40, opacity: 0, rotate: (i % 2 ? 1 : -1) * 30 }}
              animate={{ y: 150, opacity: [0, 1, 1, 0], rotate: (i % 2 ? -1 : 1) * 15 }}
              transition={{ duration: 0.9, delay: i * 0.08, ease: "easeIn" }}
            />
          ))}
        <BowlSvg className="absolute bottom-0 h-[150px] w-[280px]" />
      </div>
      <p className="mt-6 font-display text-2xl font-semibold">Filling your bowl…</p>
      <p className="mt-1 text-muted">
        {hobbies.length === 1 ? hobbies[0] : `${hobbies.slice(0, -1).join(", ")} and ${hobbies.at(-1)}`}
      </p>
      {writing.length > 0 && <p className="mt-3 text-sm text-muted">✨ Fresh AI chits for {writing.join(", ")} are on the way</p>}
    </div>
  );
}
