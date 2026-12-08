"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Header } from "@/components/Header";
import { GOOGLE_CLIENT_ID, loadGoogleIdentity, makeNonce } from "@/lib/googleSignIn";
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
        <li>🔑 No password: {auth.googleEnabled ? "one tap with Google, or an email link" : "we email you a sign-in link"}</li>
      </ul>
      {auth.googleEnabled && (
        <>
          <GoogleButton onError={setError} />
          <div className="mt-4 flex items-center gap-3 text-sm text-muted" aria-hidden>
            <span className="h-px flex-1 bg-line" />
            or get an email link
            <span className="h-px flex-1 bg-line" />
          </div>
        </>
      )}
      <form
        className={`${auth.googleEnabled ? "mt-4" : "mt-5"} flex flex-wrap gap-2`}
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

/**
 * Google's own sign-in button, rendered on our page so Google shows hobby-bowl.vercel.app.
 * If Google's script can't load (blocked, offline), falls back to the redirect flow.
 */
function GoogleButton({ onError }: { onError: (msg: string | null) => void }) {
  const auth = useAuth();
  const router = useRouter();
  const box = useRef<HTMLDivElement>(null);
  const [fallback, setFallback] = useState(false);
  const [busy, setBusy] = useState(false);
  const { signInWithGoogleToken } = auth;

  useEffect(() => {
    let live = true;
    (async () => {
      try {
        const [gid, nonce] = await Promise.all([loadGoogleIdentity(), makeNonce()]);
        if (!live || !box.current) return;
        gid.initialize({
          client_id: GOOGLE_CLIENT_ID,
          nonce: nonce.hashed,
          ux_mode: "popup",
          context: "signin",
          callback: async ({ credential }) => {
            if (!credential) return onError("Google sign-in was cancelled.");
            setBusy(true);
            onError(null);
            const res = await signInWithGoogleToken(credential, nonce.raw);
            if (res.error) {
              setBusy(false);
              onError(res.error);
            } else {
              router.push("/bowl");
            }
          },
        });
        gid.renderButton(box.current, {
          theme: "outline",
          size: "large",
          text: "continue_with",
          shape: "pill",
          logo_alignment: "center",
          width: Math.min(400, box.current.offsetWidth || 320),
        });
      } catch {
        if (live) setFallback(true);
      }
    })();
    return () => {
      live = false;
    };
  }, [signInWithGoogleToken, onError, router]);

  if (fallback) {
    return (
      <button
        type="button"
        className="btn-ghost mt-5 w-full cursor-pointer gap-2.5"
        onClick={async () => {
          onError(null);
          const res = await auth.signInWithGoogleRedirect();
          if (res.error) onError(res.error);
        }}
      >
        <GoogleMark /> Continue with Google
      </button>
    );
  }
  return (
    <div className="mt-5 flex min-h-[44px] justify-center" aria-busy={busy}>
      {busy ? <p className="py-2 text-muted">Signing you in…</p> : null}
      <div ref={box} className={`w-full max-w-[400px] ${busy ? "hidden" : ""}`} />
    </div>
  );
}

/** Google "G" logo (brand colors, as Google's sign-in guidelines ask). */
function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden>
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}
