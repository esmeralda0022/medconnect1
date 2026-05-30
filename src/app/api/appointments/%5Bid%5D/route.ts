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

    const appointment = await db.appointment.findUnique({
      where: { id },
      include: {
        doctor: { include: { user: { select: { name: true, avatar: true, id: true } } } },
        patient: { select: { name: true, avatar: true } },
        slot: true,
      },
    }) as any;


    if (!appointment) {
      return NextResponse.json({ error: "Appointment not found" }, { status: 404 });
    }

    // Verify ownership
    if (appointment.patientId !== supabaseUser.id && appointment.doctor.userId !== supabaseUser.id) {
       return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json({ 
      data: {
        ...appointment,
        isDoctor: appointment.doctor.userId === supabaseUser.id,
        isPatient: appointment.patientId === supabaseUser.id
      } 
    }, { status: 200 });

  } catch (error) {
    console.error("[GET /api/appointments/[id]]", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
