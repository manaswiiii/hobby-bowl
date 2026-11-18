"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useBowl } from "@/state/BowlProvider";

/** New visitors (no bowl in this browser) go to onboarding. */
export function RedirectIfNoBowl() {
  const { status } = useBowl();
  const router = useRouter();
  useEffect(() => {
    if (status === "empty") router.replace("/start");
  }, [status, router]);
  return null;
}

/** Renders children once the bowl has loaded, a quiet placeholder before. */
export function WhenReady({ children, minHeight = 420 }: { children: ReactNode; minHeight?: number }) {
  const { status } = useBowl();
  if (status !== "ready") {
    return (
      <div className="grid place-items-center text-muted" style={{ minHeight }} aria-busy="true">
        <p>Fetching your bowl…</p>
      </div>
    );
  }
  return <>{children}</>;
}
