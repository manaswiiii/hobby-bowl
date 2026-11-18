"use client";

import { CUSTOM_GUIDE_TIP } from "@/domain/fallback";
import { guideSections, type HobbyInfo } from "@/domain/guide";
import type { UserChit } from "@/domain/schemas";
import { categories } from "@/repos";

/** "💡 How do I start?": category nudge + per-hobby why / 3 steps / links. */
export function GuidePanel({
  chit,
  info,
  id,
  compact = false,
}: {
  chit: UserChit;
  info: Record<string, HobbyInfo>;
  id?: string;
  compact?: boolean;
}) {
  const cat = categories[chit.category];
  const sections = guideSections(chit, info);
  return (
    <section
      id={id}
      aria-label="How do I start?"
      className={`panel border-l-8 px-5 py-4 text-left ${compact ? "mt-2" : "mt-[18px]"}`}
      style={{ borderLeftColor: cat.color }}
    >
      {!compact && <h3 className="mb-1 font-display text-xl font-semibold">💡 {chit.text}</h3>}
      <div className="mb-3 rounded-[10px] bg-cream px-3 py-2.5 font-semibold">{cat.nudge}</div>
      {sections.length === 0 && <p className="mb-2.5 text-muted">{CUSTOM_GUIDE_TIP}</p>}
      {sections.map((s, i) => (
        <div key={s.title}>
          {i > 0 && <hr className="my-3.5 border-t border-dashed border-line" />}
          <p className="mb-2.5 text-muted">
            <b className="text-ink">{s.title}:</b> {s.guide.why}
          </p>
          <ol className="mb-3 list-decimal space-y-1.5 pl-5">
            {s.guide.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          {s.guide.links.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {s.guide.links.map((l) => (
                <a
                  key={l.url}
                  href={l.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block rounded-full border border-line bg-cream px-3 py-[7px] text-[.88rem] font-bold text-ink no-underline hover:border-ink"
                >
                  {l.label} <span aria-hidden>↗</span>
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              ))}
            </div>
          )}
        </div>
      ))}
    </section>
  );
}
