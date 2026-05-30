import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { createClient } from "@/lib/supabase/server";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = await createClient();
    const { data: { user: supabaseUser } } = await supabase.auth.getUser();

    if (!supabaseUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    // First find the internal DB user
    const dbUser = await db.user.findUnique({
      where: { supabaseId: supabaseUser.id },
    });

    if (!dbUser) {
       return NextResponse.json({ error: "User profile not found" }, { status: 404 });
    }

    const record = await (db as any).medicalRecord.findUnique({
      where: { id },
      include: {
        doctor: { include: { user: { select: { id: true, name: true, avatar: true } } } },
        patient: { select: { name: true, id: true } },
        appointment: true
      }
    });


    if (!record) {
      return NextResponse.json({ error: "Medical record not found" }, { status: 404 });
    }

    // Verify ownership: Caller must be the patient related to the record OR the doctor who created it.
    const isPatient = record.patientId === dbUser.id;
    const isDoctor = record.doctorId === dbUser.id || record.doctor.userId === dbUser.id;

    if (!isPatient && !isDoctor) {
       return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json({ data: record }, { status: 200 });
  } catch (error) {
    console.error("[GET /api/records/[id]]", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
