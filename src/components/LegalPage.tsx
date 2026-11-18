import Link from "next/link";
import type { ReactNode } from "react";
import { Header } from "./Header";

export const CONTACT_EMAIL = "manaswikalyan03@gmail.com";
export const LEGAL_UPDATED = "November 18, 2026";

/** Shared layout for the Privacy and Terms pages: readable column, plain prose. */
export function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="mx-auto max-w-[680px] px-4 pt-7 pb-16 sm:px-[18px]">
      <Header
        nav={
          <>
            <Link href="/" className="hover:text-ink">
              ← Home
            </Link>
            <span />
          </>
        }
      />
      <article className="panel px-5 py-6 sm:px-8 [&_a]:font-bold [&_a]:underline [&_h2]:mt-7 [&_h2]:mb-2 [&_h2]:font-display [&_h2]:text-xl [&_h2]:font-semibold [&_li]:mb-1.5 [&_p]:mb-3 [&_ul]:mb-3 [&_ul]:list-disc [&_ul]:pl-5">
        <h1 className="font-display text-3xl font-semibold">{title}</h1>
        <p className="mt-1 text-sm text-muted">Last updated {LEGAL_UPDATED}</p>
        {children}
      </article>
    </main>
  );
}
