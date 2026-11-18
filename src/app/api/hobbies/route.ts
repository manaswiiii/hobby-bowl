import type { HobbiesResponse, ResolveResponse } from "@/domain/api";
import { getGeneratedHobbies, resolveHobby } from "@/server/hobbyService";

function clientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  return (fwd?.split(",")[0] || req.headers.get("x-real-ip") || "local").trim();
}

const configured = () => !!(process.env.ANTHROPIC_API_KEY && process.env.SUPABASE_SECRET_KEY && process.env.NEXT_PUBLIC_SUPABASE_URL);

/** POST { input } → resolve a typed hobby: curated, cached, or freshly generated. */
export async function POST(req: Request) {
  if (!configured()) return Response.json({ kind: "unavailable", reason: "not_configured" } satisfies ResolveResponse);
  let input: unknown;
  try {
    input = (await req.json())?.input;
  } catch {
    return Response.json({ error: "bad json" }, { status: 400 });
  }
  if (typeof input !== "string") return Response.json({ error: "input must be a string" }, { status: 400 });
  try {
    const result = await resolveHobby(input, clientIp(req));
    return Response.json(result satisfies ResolveResponse, { status: result.kind === "unavailable" && result.reason === "rate_limited" ? 429 : 200 });
  } catch (e) {
    console.error("POST /api/hobbies failed", e);
    return Response.json({ kind: "unavailable", reason: "error" } satisfies ResolveResponse, { status: 500 });
  }
}

/** GET ?keys=a,b → generated hobbies by key (for guides and rebuilding bowls). */
export async function GET(req: Request) {
  if (!configured()) return Response.json({ hobbies: [] } satisfies HobbiesResponse);
  const keys = (new URL(req.url).searchParams.get("keys") ?? "").split(",").filter(Boolean);
  try {
    return Response.json({ hobbies: await getGeneratedHobbies(keys) } satisfies HobbiesResponse);
  } catch (e) {
    console.error("GET /api/hobbies failed", e);
    return Response.json({ hobbies: [] } satisfies HobbiesResponse, { status: 500 });
  }
}
