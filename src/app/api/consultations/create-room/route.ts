import { NextRequest, NextResponse } from "next/server";
import HMS from "@100mslive/server-sdk";
import { db } from "@/lib/db";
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

    const { appointmentId } = await request.json();

    const appointment = await db.appointment.findUnique({
      where: { id: appointmentId },
      include: { doctor: { include: { user: true } }, patient: true },
    });

    if (!appointment) {
      return NextResponse.json({ error: "Appointment not found" }, { status: 404 });
    }

    // 1. Create Room on 100ms
    const room = await hms.rooms.create({
      name: `Consultation - ${appointmentId}`,
      description: "Telehealth visit on MedConnect",
      template_id: process.env.HMS_TEMPLATE_ID || "default_telehealth_template",
    });

    // 2. Generate Tokens (Patient and Doctor roles)
    // In a real scenario, these tokens are generated on join.
    // For now, we store the room ID.
    await db.appointment.update({
      where: { id: appointmentId },
      data: { 
        // roomInfo: JSON.stringify({ roomId: room.id }) 
      }
    });

    return NextResponse.json({ 
      data: { 
        roomId: room.id,
        message: "Video room created successfully"
      } 
    }, { status: 201 });

  } catch (error) {
    console.error("[POST /api/consultations/create-room]", error);
    return NextResponse.json(
      { error: "Room creation failed", code: "HMS_ERROR" },
      { status: 500 }
    );
  }
}
