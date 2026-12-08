"use client";

/**
 * Google's own "Sign in with Google" button (Google Identity Services), loaded on
 * our page. Because the sign-in happens on hobby-bowl.vercel.app instead of being
 * redirected through Supabase, Google's screens and receipt emails show our site.
 * Google returns a signed ID token, which Supabase verifies (signInWithIdToken).
 */

/** Public OAuth client ID (not a secret: Google shows it in every sign-in URL). */
export const GOOGLE_CLIENT_ID =
  process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "1043711174821-m8l9uk1lvp4m9ruda0h55m22p3ns9fsj.apps.googleusercontent.com";

type CredentialResponse = { credential?: string };
type GoogleId = {
  initialize(config: {
    client_id: string;
    callback: (r: CredentialResponse) => void;
    nonce?: string;
    ux_mode?: "popup" | "redirect";
    use_fedcm_for_button?: boolean;
    context?: "signin" | "signup" | "use";
  }): void;
  renderButton(
    el: HTMLElement,
    options: { theme?: string; size?: string; text?: string; shape?: string; width?: number; logo_alignment?: string },
  ): void;
};
declare global {
  interface Window {
    google?: { accounts: { id: GoogleId } };
  }
}

let loading: Promise<GoogleId> | null = null;

/** Load Google's script once. */
export function loadGoogleIdentity(): Promise<GoogleId> {
  if (window.google?.accounts?.id) return Promise.resolve(window.google.accounts.id);
  return (loading ??= new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://accounts.google.com/gsi/client";
    s.async = true;
    s.onload = () => (window.google?.accounts?.id ? resolve(window.google.accounts.id) : reject(new Error("Google sign-in didn't load")));
    s.onerror = () => {
      loading = null;
      reject(new Error("Couldn't reach Google sign-in"));
    };
    document.head.appendChild(s);
  }));
}

/** A one-time random value; Google signs its hash into the token, Supabase checks it. */
export async function makeNonce(): Promise<{ raw: string; hashed: string }> {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  const raw = btoa(String.fromCharCode(...bytes)).replace(/[+/=]/g, "");
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(raw));
  const hashed = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
  return { raw, hashed };
}
