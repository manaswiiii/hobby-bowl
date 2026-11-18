"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Header } from "@/components/Header";
import { useAuth } from "@/state/AuthProvider";

export default function AccountPage() {
  return (
    <main className="mx-auto max-w-[560px] px-4 pt-7 pb-16 sm:px-[18px]">
      <Header
        sub="Keep your bowl in sync on every device."
        nav={
          <>
            <Link href="/bowl" className="hover:text-ink">
              ← My bowl
            </Link>
            <Link href="/" className="hover:text-ink">
              Home
            </Link>
          </>
        }
      />
      <AccountPanel />
    </main>
  );
}

function AccountPanel() {
  const auth = useAuth();
  if (auth.status === "loading") return <p className="text-center text-muted">Checking your account…</p>;
  if (!auth.available) {
    return <p className="panel p-5 text-center text-muted">Accounts aren&apos;t switched on for this site yet.</p>;
  }
  return auth.status === "signedIn" ? <SignedIn email={auth.email} /> : <SignIn />;
}

function SignIn() {
  const auth = useAuth();
  const [email, setEmail] = useState("");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (sentTo) {
    return (
      <section className="panel p-6 text-center" aria-live="polite">
        <div className="text-4xl" aria-hidden>
          📬
        </div>
        <h2 className="mt-2 font-display text-2xl font-semibold">Check your inbox</h2>
        <p className="mt-2 text-muted">
          We sent a sign-in link to <b className="text-ink">{sentTo}</b>. Open it on the device you want to use and
          you&apos;re in.
        </p>
        <p className="mt-3 text-sm text-muted">Nothing after a minute? Check spam, or try again.</p>
        <button type="button" className="btn-ghost mt-4 cursor-pointer" onClick={() => setSentTo(null)}>
          Use a different email
        </button>
      </section>
    );
  }

  return (
    <section className="panel p-5 sm:p-6">
      <h2 className="font-display text-2xl font-semibold">Sign in to sync</h2>
      <ul className="mt-3 space-y-1.5 text-[.95rem] text-muted">
        <li>☁️ Your bowl, levels and streak on your phone and laptop</li>
        <li>🫶 The bowl on this device comes with you, nothing is lost</li>
        <li>🔑 No password: we email you a sign-in link</li>
      </ul>
      <form
        className="mt-5 flex flex-wrap gap-2"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setError(null);
          const res = await auth.sendMagicLink(email);
          setBusy(false);
          if (res.error) setError(res.error);
          else setSentTo(email.trim());
        }}
      >
        <label htmlFor="email" className="sr-only">
          Email
        </label>
        <input
          id="email"
          type="email"
          required
          autoComplete="email"
          inputMode="email"
          className="field min-w-0 flex-[1_1_240px] py-3 text-base"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <button type="submit" className="btn-primary cursor-pointer" disabled={busy || !email.trim()}>
          {busy ? "Sending…" : "Email me a link"}
        </button>
      </form>
      {error && (
        <p role="alert" className="mt-3 text-big">
          {error}
        </p>
      )}
    </section>
  );
}

function SignedIn({ email }: { email: string }) {
  const auth = useAuth();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <section className="panel p-5 text-center sm:p-6">
      <div className="text-4xl" aria-hidden>
        ☁️
      </div>
      <h2 className="mt-2 font-display text-2xl font-semibold">You&apos;re synced</h2>
      <p className="mt-1 text-muted">
        Signed in as <b className="text-ink">{email}</b>. Your bowl follows you to any device you sign in on.
      </p>
      <div className="mt-5 flex flex-wrap justify-center gap-2.5">
        <Link href="/bowl" className="btn-primary no-underline">
          Go to my bowl
        </Link>
        <button
          type="button"
          className="btn-ghost cursor-pointer"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            await auth.signOut();
            router.replace("/");
          }}
        >
          {busy ? "Signing out…" : "Sign out"}
        </button>
      </div>
      <p className="mt-4 text-sm text-muted">Signing out removes the bowl from this device only. It stays in your account.</p>
    </section>
  );
}
