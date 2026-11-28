import { connection } from "next/server";
import { db } from "@/server/supabase";

/**
 * Daily keep-alive (Vercel Cron, see vercel.json). Supabase's free plan pauses
 * projects after 7 days without activity; one tiny read a day prevents that.
 * No AI calls, nothing written. If CRON_SECRET is set in Vercel, only Vercel's
 * cron (which sends it as a Bearer token) can call this.
 */
export async function GET(req: Request) {
  await connection(); // always run at request time, never a cached response
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.get("authorization") !== `Bearer ${secret}`) {
    return Response.json({ ok: false }, { status: 401 });
  }
  const { error } = await db().from("hobbies").select("key").limit(1);
  if (error) {
    console.error("keepalive failed", error.message);
    return Response.json({ ok: false }, { status: 500 });
  }
  return Response.json({ ok: true, at: new Date().toISOString() });
}
