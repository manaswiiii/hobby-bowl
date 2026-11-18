/** Wire types for /api/hobbies, shared by the server route and ApiLibraryRepo. */
import type { Hobby } from "./schemas";

export type ResolveResponse =
  | { kind: "library"; key: string }
  | { kind: "generated"; hobby: Hobby }
  | { kind: "rejected"; reason: string }
  | { kind: "unavailable"; reason: "rate_limited" | "daily_cap" | "error" | "not_configured" };

export type HobbiesResponse = { hobbies: Hobby[] };

export const MAX_INPUT_CHARS = 60;
