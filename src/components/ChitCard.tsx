import type { CategoryId } from "@/domain/schemas";
import { categories } from "@/repos";

/** A paper chit: colored top border, category tag, text, hobby name. */
export function ChitCard({ category, text, hobby }: { category: CategoryId; text: string; hobby: string }) {
  const cat = categories[category];
  return (
    <div
      className="w-full rounded-2xl border-t-[10px] bg-card px-[22px] pt-[22px] pb-[18px] text-center shadow-chit"
      style={{ borderTopColor: cat.color }}
    >
      <span
        className="inline-block rounded-full px-2.5 py-1 text-xs font-extrabold tracking-[.08em] uppercase"
        style={{ background: cat.bg }}
      >
        {cat.label}
        {category !== "wild" && <span className="font-bold normal-case tracking-normal"> · {cat.time}</span>}
      </span>
      <p className="mt-3 mb-1 font-display text-[1.35rem] leading-[1.3] font-semibold text-balance">{text}</p>
      <p className="text-[.9rem] text-muted">{hobby}</p>
    </div>
  );
}
