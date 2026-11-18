"use client";

import Link from "next/link";
import { useAuth } from "@/state/AuthProvider";

/** "☁️ Sign in to sync" / "☁️ Synced" in the page nav. */
export function AccountLink() {
  const auth = useAuth();
  if (!auth.available || auth.status === "loading") return <span aria-hidden className="w-16" />;
  return (
    <Link href="/account" className="hover:text-ink" title={auth.status === "signedIn" ? `Signed in as ${auth.email}` : undefined}>
      ☁️ {auth.status === "signedIn" ? "Synced" : "Sign in to sync"}
    </Link>
  );
}
