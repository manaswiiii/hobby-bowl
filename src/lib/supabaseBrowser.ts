"use client";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | null | undefined;

/** Same answer on the server and in the browser (env vars are inlined at build time). */
export const accountsEnabled = () =>
  !!(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);

/**
 * Browser Supabase client (publishable key only; RLS protects every row).
 * Returns null when accounts aren't configured, so the app keeps working signed-out.
 */
export function supabaseBrowser(): SupabaseClient | null {
  if (client !== undefined) return client;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key || typeof window === "undefined") return (client = null);
  return (client = createClient(url, key, {
    // Implicit flow: the emailed link signs in whichever browser opens it
    // (people often request a link on one device and tap it on another).
    auth: { flowType: "implicit", persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
  }));
}
