"use client";

import { useBowl } from "@/state/BowlProvider";

/** Background news, e.g. "✨ Fresh chits added for Pottery." */
export function Notice() {
  const { notice, dismissNotice } = useBowl();
  if (!notice) return null;
  return (
    <div role="status" className="mx-auto mb-4 flex max-w-[560px] items-start gap-2 rounded-xl bg-wild-bg px-4 py-2.5 text-[.92rem]">
      <p className="flex-1">{notice}</p>
      <button type="button" onClick={dismissNotice} aria-label="Dismiss" className="cursor-pointer px-1 text-muted hover:text-ink">
        ✕
      </button>
    </div>
  );
}
