"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Header } from "@/components/Header";
import { useAuth } from "@/state/AuthProvider";

/** Where the emailed sign-in link lands. Supabase finishes the sign-in from the URL; we just wait. */
export default function AuthCallbackPage() {
  const auth = useAuth();
  const router = useRouter();
  const [timedOut, setTimedOut] = useState(false);
  const urlError = useSyncExternalStore(
    () => () => {},
    () => {
      const p = new URLSearchParams(window.location.search + window.location.hash.replace(/^#/, "&"));
      return p.get("error_description") || p.get("error");
    },
    () => null,
  );

  useEffect(() => {
    if (auth.status === "signedIn") router.replace("/bowl");
  }, [auth.status, router]);

  useEffect(() => {
    const t = setTimeout(() => setTimedOut(true), 12000);
    return () => clearTimeout(t);
  }, []);

  const failed = urlError || (timedOut && auth.status === "signedOut");
  return (
    <main className="mx-auto max-w-[560px] px-4 pt-7 pb-16 sm:px-[18px]">
      <Header />
      <section className="panel p-6 text-center" aria-live="polite">
        {failed ? (
          <>
            <div className="text-4xl" aria-hidden>
              😕
            </div>
            <h2 className="mt-2 font-display text-2xl font-semibold">That link didn&apos;t work</h2>
            <p className="mt-2 text-muted">
              {urlError ? `${urlError}. ` : ""}Sign-in links expire after a while and work only once.
            </p>
            <Link href="/account" className="btn-primary mt-4 no-underline">
              Send a new link
            </Link>
          </>
        ) : (
          <>
            <div className="text-4xl" aria-hidden>
              🥣
            </div>
            <h2 className="mt-2 font-display text-2xl font-semibold">Signing you in…</h2>
            <p className="mt-2 text-muted">Bringing your bowl along.</p>
          </>
        )}
      </section>
    </main>
  );
}
