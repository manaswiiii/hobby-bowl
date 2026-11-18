import "server-only";
import { createHash } from "node:crypto";
import libraryJson from "@/data/library.json";
import { MAX_INPUT_CHARS, type ResolveResponse } from "@/domain/api";
import { clean, matchHobby, slugify } from "@/domain/normalize";
import { Hobby, Library } from "@/domain/schemas";
import { serverEnv } from "./env";
import { generateHobby } from "./generate";
import { db } from "./supabase";

const curated = Library.parse(libraryJson).hobbies.filter((h) => !h.hidden);
const curatedKeys = new Set(curated.map((h) => h.key));

type HobbyRow = {
  key: string;
  name: string;
  emoji: string | null;
  aliases: string[];
  source: "curated" | "generated";
  reviewed: boolean;
  guide: unknown;
  chits: unknown;
};

const rowToHobby = (r: HobbyRow): Hobby | null => {
  const p = Hobby.safeParse({ ...r, emoji: r.emoji ?? undefined });
  return p.success ? p.data : null;
};

export function requesterId(ip: string): string {
  return createHash("sha256").update(`${serverEnv.hashSalt()}:${ip}`).digest("hex").slice(0, 32);
}

async function findCached(inputKey: string, cleaned: string): Promise<ResolveResponse | null> {
  const byKey = await db().from("hobbies").select("*").eq("key", inputKey).maybeSingle<HobbyRow>();
  if (byKey.error) throw byKey.error;
  if (byKey.data) {
    const h = rowToHobby(byKey.data);
    if (h) return { kind: "generated", hobby: h };
  }
  const byAlias = await db().from("hobbies").select("*").contains("aliases", [cleaned]).limit(1).maybeSingle<HobbyRow>();
  if (byAlias.error) throw byAlias.error;
  if (byAlias.data) {
    const h = rowToHobby(byAlias.data);
    if (h) return { kind: "generated", hobby: h };
  }
  const lookup = await db().from("hobby_lookups").select("*").eq("input_key", inputKey).maybeSingle<{ target_key: string | null; rejected: string | null }>();
  if (lookup.error) throw lookup.error;
  if (lookup.data?.rejected) return { kind: "rejected", reason: lookup.data.rejected };
  if (lookup.data?.target_key) {
    if (curatedKeys.has(lookup.data.target_key)) return { kind: "library", key: lookup.data.target_key };
    const t = await db().from("hobbies").select("*").eq("key", lookup.data.target_key).maybeSingle<HobbyRow>();
    const h = t.data && rowToHobby(t.data);
    if (h) return { kind: "generated", hobby: h };
  }
  return null;
}

async function overLimits(requester: string): Promise<ResolveResponse | null> {
  const hourAgo = new Date(Date.now() - 3600_000).toISOString();
  const dayAgo = new Date(Date.now() - 86_400_000).toISOString();
  const mine = await db().from("generation_log").select("id", { count: "exact", head: true }).eq("requester", requester).gte("created_at", hourAgo);
  if (mine.error) throw mine.error;
  if ((mine.count ?? 0) >= serverEnv.perRequesterPerHour()) return { kind: "unavailable", reason: "rate_limited" };
  const all = await db().from("generation_log").select("id", { count: "exact", head: true }).gte("created_at", dayAgo);
  if (all.error) throw all.error;
  if ((all.count ?? 0) >= serverEnv.dailyCap()) return { kind: "unavailable", reason: "daily_cap" };
  return null;
}

/** Same hobby typed by two people at once → one generation. */
const inFlight = new Map<string, Promise<ResolveResponse>>();

export async function resolveHobby(input: string, ip: string): Promise<ResolveResponse> {
  const text = input.replace(/\s+/g, " ").trim();
  if (!text) return { kind: "rejected", reason: "Type a hobby first." };
  if (text.length > MAX_INPUT_CHARS) return { kind: "rejected", reason: `Keep it under ${MAX_INPUT_CHARS} characters.` };

  const local = matchHobby(text, curated);
  if (local?.kind === "library") return { kind: "library", key: local.key };

  const inputKey = slugify(text);
  if (!inputKey) return { kind: "rejected", reason: "That doesn't look like a hobby." };

  const running = inFlight.get(inputKey);
  if (running) return running;
  const p = resolveUncached(text, inputKey, ip).finally(() => inFlight.delete(inputKey));
  inFlight.set(inputKey, p);
  return p;
}

async function resolveUncached(text: string, inputKey: string, ip: string): Promise<ResolveResponse> {
  const cached = await findCached(inputKey, clean(text));
  if (cached) return cached;

  const requester = requesterId(ip);
  const limited = await overLimits(requester);
  if (limited) return limited;

  const log = await db().from("generation_log").insert({ requester, input: text }).select("id").single<{ id: number }>();
  if (log.error) throw log.error;
  const finish = (status: string, hobbyKey: string | null, usage: { input: number; output: number }) =>
    db().from("generation_log").update({ status, hobby_key: hobbyKey, input_tokens: usage.input, output_tokens: usage.output }).eq("id", log.data.id);

  const gen = await generateHobby(text);
  switch (gen.kind) {
    case "existing": {
      await db().from("hobby_lookups").upsert({ input_key: inputKey, target_key: gen.key });
      await finish("existing", gen.key, gen.usage);
      return { kind: "library", key: gen.key };
    }
    case "rejected": {
      await db().from("hobby_lookups").upsert({ input_key: inputKey, rejected: gen.reason });
      await finish("rejected", null, gen.usage);
      return { kind: "rejected", reason: gen.reason };
    }
    case "failed": {
      console.error("Hobby generation failed:", text, gen.reason);
      await finish("failed", null, gen.usage);
      return { kind: "unavailable", reason: "error" };
    }
    case "generated": {
      const h = gen.hobby;
      if (curatedKeys.has(h.key)) {
        // Model wrote a new hobby whose name collides with a curated one: use the curated one.
        await db().from("hobby_lookups").upsert({ input_key: inputKey, target_key: h.key });
        await finish("existing", h.key, gen.usage);
        return { kind: "library", key: h.key };
      }
      const ins = await db()
        .from("hobbies")
        .upsert(
          { key: h.key, name: h.name, emoji: h.emoji ?? null, aliases: h.aliases, source: "generated", reviewed: false, guide: h.guide, chits: h.chits, model: serverEnv.generationModel() },
          { onConflict: "key", ignoreDuplicates: true },
        );
      if (ins.error) throw ins.error;
      if (inputKey !== h.key) await db().from("hobby_lookups").upsert({ input_key: inputKey, target_key: h.key });
      await finish("ok", h.key, gen.usage);
      // Return what's stored (another request may have written this key first).
      const stored = await db().from("hobbies").select("*").eq("key", h.key).maybeSingle<HobbyRow>();
      return { kind: "generated", hobby: (stored.data && rowToHobby(stored.data)) || h };
    }
  }
}

export async function getGeneratedHobbies(keys: string[]): Promise<Hobby[]> {
  const wanted = [...new Set(keys)].filter((k) => /^[a-z0-9-]{1,48}$/.test(k) && !curatedKeys.has(k)).slice(0, 50);
  if (!wanted.length) return [];
  const res = await db().from("hobbies").select("*").in("key", wanted);
  if (res.error) throw res.error;
  return (res.data as HobbyRow[]).map(rowToHobby).filter((h): h is Hobby => !!h);
}
