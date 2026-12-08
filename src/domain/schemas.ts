/**
 * Data model (SPEC §5) as Zod schemas. Types are inferred from these, so the
 * same schemas validate the seed library (M1), localStorage data (M1),
 * LLM output (M2) and rows from Supabase (M3).
 */
import { z } from "zod";

export const CATEGORY_IDS = ["quick", "medium", "big", "wild"] as const;
export const CategoryId = z.enum(CATEGORY_IDS);
export type CategoryId = z.infer<typeof CategoryId>;

export const Category = z.object({
  label: z.string(),
  time: z.string(),
  color: z.string(),
  bg: z.string(),
  nudge: z.string(),
});
export type Category = z.infer<typeof Category>;

export const Link = z.object({
  label: z.string().min(1),
  url: z.url(),
});
export type Link = z.infer<typeof Link>;

export const Guide = z.object({
  why: z.string().min(1),
  steps: z.array(z.string().min(1)).length(3),
  links: z.array(Link).max(4),
});
export type Guide = z.infer<typeof Guide>;

export const Level = z.enum(["any", "beginner", "intermediate", "advanced"]);
export const Cost = z.enum(["free", "low", "paid"]);
export const Setting = z.enum(["home", "campus", "out", "anywhere"]);
export const Social = z.enum(["solo", "friends", "either"]);

/** A location-specific rewrite of a chit, used by M2 localization. */
export const LocalVariant = z.object({
  locale: z.string(), // e.g. "los-angeles"
  text: z.string(),
});

export const LibraryChit = z.object({
  id: z.string(),
  category: CategoryId,
  text: z.string().min(1),
  level: Level.optional(),
  cost: Cost.optional(),
  setting: Setting.optional(),
  social: Social.optional(),
  variants: z.array(LocalVariant).optional(),
});
export type LibraryChit = z.infer<typeof LibraryChit>;

export const Hobby = z.object({
  key: z.string(), // "electric-guitar"
  name: z.string(), // "Electric guitar"
  emoji: z.string().optional(),
  aliases: z.array(z.string()),
  source: z.enum(["curated", "generated"]),
  reviewed: z.boolean(),
  /** Other library hobbies whose chits also apply (e.g. japanese → languages). */
  includes: z.array(z.string()).optional(),
  /** Hidden hobbies (the wildcard pool) can't be picked during onboarding. */
  hidden: z.boolean().optional(),
  guide: Guide,
  chits: z.array(LibraryChit),
});
export type Hobby = z.infer<typeof Hobby>;

/** A chit that combines 2+ hobbies; included only if the user has all of them. */
export const ComboChit = LibraryChit.extend({
  hobbyKeys: z.array(z.string()).min(2),
});
export type ComboChit = z.infer<typeof ComboChit>;

export const Library = z.object({
  version: z.number(),
  /** Content hash; changes whenever curated chits change, so bowls know to refresh. */
  revision: z.string().optional(),
  categories: z.record(CategoryId, Category),
  hobbies: z.array(Hobby),
  combos: z.array(ComboChit),
});
export type Library = z.infer<typeof Library>;

// ---------- per-user data ----------

export const HobbySource = z.enum(["library", "fallback", "generated"]);
export type HobbySource = z.infer<typeof HobbySource>;

export const UserHobby = z.object({
  key: z.string(),
  /** Display name. For library hobbies it's the library name; otherwise what the user typed. */
  name: z.string(),
  source: HobbySource,
  level: z.enum(["beginner", "intermediate", "expert"]).optional(),
  goal: z.enum(["relax", "improve", "social", "create"]).optional(),
  focus: z.boolean().optional(),
});
export type UserHobby = z.infer<typeof UserHobby>;

export const UserProfile = z.object({
  id: z.string(),
  hobbies: z.array(UserHobby),
  dailyHabits: z.array(z.string()),
  city: z.string().optional(),
  budget: z.enum(["free", "some"]),
  social: Social,
  freeTime: z.object({ weekday: z.string(), weekend: z.string() }),
  createdAt: z.string(),
  /** Library revision this bowl was last built from. */
  libraryRevision: z.string().optional(),
});
export type UserProfile = z.infer<typeof UserProfile>;

export const ChitOrigin = z.enum([
  "library",
  "fallback", // M1 placeholder set for hobbies not in the library; M2 replaces with "generated"
  "generated",
  "combo",
  "local",
  "custom",
  "wildcard",
]);
export type ChitOrigin = z.infer<typeof ChitOrigin>;

export const UserChit = z.object({
  id: z.string(),
  hobbyKeys: z.array(z.string()),
  category: CategoryId,
  text: z.string().min(1),
  guideKeys: z.array(z.string()),
  origin: ChitOrigin,
  /** Display label for custom chits whose hobby isn't one of the user's hobbies. */
  label: z.string().optional(),
  /** Id of the library/generated chit this came from (lets rebuilds stay idempotent). */
  sourceId: z.string().optional(),
  edited: z.boolean().optional(),
  removed: z.boolean().optional(), // soft delete: stays removed across rebuilds
  createdAt: z.string(),
});
export type UserChit = z.infer<typeof UserChit>;

export const DoneEntry = z.object({
  id: z.string(),
  userChitId: z.string(),
  doneAt: z.string(),
  note: z.string().optional(),
  photoUrl: z.string().optional(),
});
export type DoneEntry = z.infer<typeof DoneEntry>;

/** Draw session state, persisted so a reload can't dodge the put-back rule. */
export const DrawSession = z.object({
  currentId: z.string().nullable(),
  lastId: z.string().nullable(),
  putBacksLeft: z.number().int().min(0).max(3),
});
export type DrawSession = z.infer<typeof DrawSession>;

export const UserData = z.object({
  schemaVersion: z.literal(1),
  profile: UserProfile,
  chits: z.array(UserChit),
  done: z.array(DoneEntry),
  session: DrawSession,
});
export type UserData = z.infer<typeof UserData>;
