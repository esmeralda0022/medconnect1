import { NextResponse } from "next/server";

// OAuth callback is no longer used — Supabase removed.
// Redirect to login if someone hits this URL.
export async function GET(request: Request) {
  const { origin } = new URL(request.url);
  return NextResponse.redirect(`${origin}/login`);
}
