"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { AccountLink } from "@/components/AccountLink";
import { DrawStage } from "@/components/DrawStage";
import { staticLibrary } from "@/repos";
import { MemoryUserRepo, STORAGE_KEY } from "@/repos/user/local";
import { useAuth } from "@/state/AuthProvider";
import { BowlProvider, useBowl } from "@/state/BowlProvider";

const DEMO_HOBBIES = ["Sketching", "Lego", "Japanese", "Stargazing", "Karaoke", "Reading"];

function hasLocalBowl() {
  try {
    return !!localStorage.getItem(STORAGE_KEY);
  } catch {
    return false;
  }
}

/** "Make my bowl", or "Go to my bowl" for returning visitors. */
export function HeroCta() {
  const auth = useAuth();
  const local = useSyncExternalStore(
    () => () => {},
    hasLocalBowl,
    () => false,
  );
  const returning = local || auth.status === "signedIn";
  return returning ? (
    <div className="flex flex-wrap justify-center gap-2.5">
      <Link href="/bowl" className="btn-primary no-underline">
        Go to my bowl →
      </Link>
      <Link href="/bowl/manage" className="btn-ghost no-underline">
        Edit my hobbies
      </Link>
    </div>
  ) : (
    <div className="flex flex-col items-center gap-3">
      <Link href="/start" className="btn-primary no-underline">
        Make my bowl →
      </Link>
      {auth.available && (
        <Link href="/account" className="text-sm font-bold text-muted underline-offset-2 hover:text-ink hover:underline">
          Already have a bowl? Sign in to get it on this device
        </Link>
      )}
    </div>
  );
}

/** Top-right of the landing page: sign in / synced. */
export function LandingNav() {
  return (
    <>
      <span />
      <AccountLink />
    </>
  );
}

/** A live bowl built from the starter library, kept in memory only. */
export function DemoBowl() {
  const [repo] = useState(() => new MemoryUserRepo());
  return (
    <BowlProvider repo={repo} lib={staticLibrary} seedHobbies={DEMO_HOBBIES}>
      <DemoInner />
    </BowlProvider>
  );
}

function DemoInner() {
  const { status } = useBowl();
  if (status !== "ready") return <div className="h-[420px]" aria-busy="true" />;
  return <DrawStage demo />;
}
