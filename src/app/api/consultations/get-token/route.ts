import { NextRequest, NextResponse } from "next/server";
import HMS from "@100mslive/server-sdk";
import { createClient } from "@/lib/supabase/server";

const hms = new HMS.SDK(
  process.env.HMS_ACCESS_KEY || "mock_access_key",
  process.env.HMS_SECRET_KEY || "mock_secret_key"
);

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user: supabaseUser } } = await supabase.auth.getUser();

    if (!supabaseUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { roomId, role } = await request.json();

    // Generate join token
    const token = await hms.auth.getAuthToken({
      roomId,
      userId: supabaseUser.id,
      role: role || "guest", // roles: host (doctor), guest (patient)
    });

    return NextResponse.json({ data: { token } }, { status: 200 });

  } catch (error) {
    console.error("[POST /api/consultations/get-token]", error);
    return NextResponse.json(
      { error: "Token generation failed", code: "HMS_TOKEN_ERROR" },
      { status: 500 }
    );
  }
}
