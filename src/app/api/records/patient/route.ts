import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user: supabaseUser } } = await supabase.auth.getUser();

    if (!supabaseUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Cross-reference: supabase UID → DB user ID
    const user = await db.user.findUnique({
      where: { supabaseId: supabaseUser.id },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Fetch all medical records for this patient (using DB primary key)
    const records = await (db as any).medicalRecord.findMany({
      where: { patientId: user.id },
      include: {
        doctor: { include: { user: { select: { name: true, avatar: true } } } },
        appointment: { select: { type: true, status: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ data: records }, { status: 200 });
  } catch (error) {
    console.error("[GET /api/records/patient]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
