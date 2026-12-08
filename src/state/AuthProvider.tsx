"use client";

import type { Session } from "@supabase/supabase-js";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { mergeBowls } from "@/domain/mergeAccounts";
import { accountsEnabled, supabaseBrowser } from "@/lib/supabaseBrowser";
import { getUserRepo } from "@/repos";
import type { UserRepo } from "@/repos/types";
import { SupabaseUserRepo } from "@/repos/user/supabase";

type AuthState =
  | { status: "loading" }
  | { status: "signedOut" }
  | { status: "signedIn"; email: string; userId: string };

export type AuthApi = AuthState & {
  /** Accounts are configured (Supabase env vars present). */
  available: boolean;
  /** The repo the bowl should use: the account when signed in, this browser otherwise. Null while loading. */
  repo: UserRepo | null;
  /** Changes whenever `repo` does; use as a React key to reset bowl state. */
  repoKey: string;
  sendMagicLink(email: string): Promise<{ error?: string }>;
  /** Google is switched on in Supabase (checked at runtime, so the button never shows broken). */
  googleEnabled: boolean;
  /** Finish Google sign-in with the ID token from Google's button on our page (shows our domain to Google). */
  signInWithGoogleToken(token: string, nonce: string): Promise<{ error?: string }>;
  /** Fallback if Google's button can't load: redirect through Supabase (shows the Supabase domain). */
  signInWithGoogleRedirect(): Promise<{ error?: string }>;
  signOut(): Promise<void>;
};

const Ctx = createContext<AuthApi | null>(null);

/** One repo per account per page load, so every screen reads and writes through the same one. */
const accountRepos = new Map<string, SupabaseUserRepo>();
let applySeq = 0;

/** First sign-in on a device that has a local bowl: fold it into the account, then clear the local copy. */
async function adoptDeviceBowl(account: SupabaseUserRepo) {
  const local = getUserRepo();
  const device = await local.load();
  if (!device) return;
  const remote = await account.load();
  await account.create(remote ? mergeBowls(remote, device) : device);
  await local.reset();
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const enabled = accountsEnabled();
  // Same first render on server and client ("loading"); the browser-only client is created after mount.
  const [state, setState] = useState<AuthState>(() => (enabled ? { status: "loading" } : { status: "signedOut" }));
  const [accountRepo, setAccountRepo] = useState<SupabaseUserRepo | null>(null);
  const [googleEnabled, setGoogleEnabled] = useState(false);

  // Which sign-in providers are on (public endpoint).
  useEffect(() => {
    if (!enabled) return;
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;
    fetch(`${url}/auth/v1/settings`, { headers: { apikey: key } })
      .then((r) => (r.ok ? r.json() : null))
      .then((s: { external?: Record<string, boolean> } | null) => setGoogleEnabled(!!s?.external?.google))
      .catch(() => {});
  }, [enabled]);

  const apply = useCallback(
    async (session: Session | null) => {
      const seq = ++applySeq;
      const sb = supabaseBrowser();
      if (!sb || !session?.user) {
        setAccountRepo(null);
        setState({ status: "signedOut" });
        return;
      }
      const id = session.user.id;
      let repo = accountRepos.get(id);
      if (!repo) accountRepos.set(id, (repo = new SupabaseUserRepo(sb, id)));
      try {
        await adoptDeviceBowl(repo);
      } catch (e) {
        console.warn("Hobby Bowl: couldn't merge this device's bowl yet", e);
      }
      if (seq !== applySeq) return; // a newer sign-in/out happened meanwhile
      setAccountRepo(repo);
      setState({ status: "signedIn", email: session.user.email ?? "", userId: session.user.id });
    },
    [],
  );

  useEffect(() => {
    const sb = supabaseBrowser();
    if (!sb) return; // accounts off: state already started as signedOut
    let current: string | null | undefined;
    const handle = (session: Session | null) => {
      const id = session?.user.id ?? null;
      if (id === current) return; // token refreshes etc.
      current = id;
      void apply(session);
    };
    void sb.auth.getSession().then(({ data }) => handle(data.session));
    const { data: sub } = sb.auth.onAuthStateChange((_event, session) => handle(session));
    return () => sub.subscription.unsubscribe();
  }, [apply]);

  const api = useMemo<AuthApi>(() => {
    const repo = state.status === "loading" ? null : state.status === "signedIn" ? accountRepo : getUserRepo();
    return {
      ...state,
      available: enabled,
      repo,
      repoKey: state.status === "signedIn" ? `user:${state.userId}` : state.status,
      async sendMagicLink(email) {
        const sb = supabaseBrowser();
        if (!sb) return { error: "Accounts aren't set up on this site yet." };
        const { error } = await sb.auth.signInWithOtp({
          email: email.trim(),
          options: { emailRedirectTo: `${window.location.origin}/auth/callback`, shouldCreateUser: true },
        });
        if (!error) return {};
        if (error.status === 429 || /rate limit/i.test(error.message)) {
          return { error: "Too many sign-in emails just now. Wait a few minutes and try again." };
        }
        return { error: error.message };
      },
      googleEnabled,
      async signInWithGoogleToken(token, nonce) {
        const sb = supabaseBrowser();
        if (!sb) return { error: "Accounts aren't set up on this site yet." };
        const { error } = await sb.auth.signInWithIdToken({ provider: "google", token, nonce });
        return error ? { error: error.message } : {};
      },
      async signInWithGoogleRedirect() {
        const sb = supabaseBrowser();
        if (!sb) return { error: "Accounts aren't set up on this site yet." };
        const { error } = await sb.auth.signInWithOAuth({
          provider: "google",
          options: { redirectTo: `${window.location.origin}/auth/callback` },
        });
        return error ? { error: error.message } : {};
      },
      async signOut() {
        const sb = supabaseBrowser();
        if (!sb) return;
        await accountRepo?.forgetDevice();
        await sb.auth.signOut();
      },
    };
  }, [state, accountRepo, enabled, googleEnabled]);

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useAuth(): AuthApi {
  const v = useContext(Ctx);
  if (!v) throw new Error("useAuth must be used inside <AuthProvider>");
  return v;
}
