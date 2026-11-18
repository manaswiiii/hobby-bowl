import "server-only";
import type { Link } from "@/domain/schemas";

const TIMEOUT_MS = 5000;
const UA = "Mozilla/5.0 (compatible; HobbyBowlLinkCheck/1.0)";

async function reachable(url: string): Promise<boolean> {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return false;
  }
  if (u.protocol !== "https:") return false;
  for (const method of ["HEAD", "GET"] as const) {
    try {
      const res = await fetch(u, {
        method,
        redirect: "follow",
        signal: AbortSignal.timeout(TIMEOUT_MS),
        headers: { "user-agent": UA, ...(method === "GET" ? { range: "bytes=0-2048" } : {}) },
      });
      void res.body?.cancel();
      if (res.status < 400 || res.status === 416) return true;
      // Some sites refuse HEAD (403/405) or bots (403); retry once with GET.
      if (method === "HEAD" && [403, 405, 429, 501].includes(res.status)) continue;
      return false;
    } catch {
      if (method === "HEAD") continue;
      return false;
    }
  }
  return false;
}

/** Keep only links that actually respond (SPEC §4.3: never show unverified links). */
export async function validateLinks(links: Link[]): Promise<Link[]> {
  const seen = new Set<string>();
  const unique = links.filter((l) => !seen.has(l.url) && seen.add(l.url));
  const ok = await Promise.all(unique.map((l) => reachable(l.url)));
  return unique.filter((_, i) => ok[i]);
}
