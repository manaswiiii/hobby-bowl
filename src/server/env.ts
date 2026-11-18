import "server-only";

function need(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Missing env var ${name} (see .env.local)`);
  return v;
}

export const serverEnv = {
  supabaseUrl: () => need("NEXT_PUBLIC_SUPABASE_URL"),
  supabaseSecretKey: () => need("SUPABASE_SECRET_KEY"),
  /** Cheapest model by default; change here (or via env) to trade cost for quality. */
  generationModel: () => process.env.HOBBY_BOWL_MODEL || "claude-haiku-5-5",
  /** Per-visitor and site-wide limits on *new* generations (cached hobbies are free). */
  perRequesterPerHour: () => Number(process.env.HOBBY_BOWL_PER_HOUR || 10),
  dailyCap: () => Number(process.env.HOBBY_BOWL_DAILY_CAP || 300),
  hashSalt: () => process.env.HOBBY_BOWL_SALT || need("SUPABASE_SECRET_KEY"),
};
