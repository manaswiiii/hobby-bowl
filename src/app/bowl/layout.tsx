import type { ReactNode } from "react";
import { BowlProvider } from "@/state/BowlProvider";
import { RedirectIfNoBowl } from "./redirect";

/**
 * Shared bowl state for /bowl and /bowl/manage. Pages always render their
 * shell; parts that need the user's data show a placeholder until it loads.
 */
export default function BowlLayout({ children }: { children: ReactNode }) {
  return (
    <BowlProvider>
      <RedirectIfNoBowl />
      {children}
    </BowlProvider>
  );
}
