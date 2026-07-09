// Supabase removed — this file is kept as a stub to avoid broken imports during migration.
// All auth is now handled via JWT + Neon DB. See src/lib/auth.ts
export async function createClient() {
  throw new Error("Supabase has been removed. Use getAuthUserFromRequest() from @/lib/auth instead.");
}
