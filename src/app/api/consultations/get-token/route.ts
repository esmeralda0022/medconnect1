import { NextRequest, NextResponse } from "next/server";
import { getAuthUserFromRequest } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const authUser = getAuthUserFromRequest(request);
    if (!authUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { roomId, role } = await request.json();

    // 100ms token generation would go here when HMS keys are configured
    const token = `mock-token-${authUser.userId}-${roomId}-${role || "guest"}`;

    return NextResponse.json({ data: { token } });
  } catch (error) {
    console.error("[POST /api/consultations/get-token]", error);
    return NextResponse.json({ error: "Token generation failed" }, { status: 500 });
  }
}
