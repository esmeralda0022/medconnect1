import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthUserFromRequest } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const authUser = getAuthUserFromRequest(request);
    if (!authUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { appointmentId } = await request.json();
    const appointment = await db.appointment.findUnique({ where: { id: appointmentId } });
    if (!appointment) return NextResponse.json({ error: "Appointment not found" }, { status: 404 });

    // 100ms room creation would go here when HMS keys are configured
    const roomId = `room-${appointmentId}-${Date.now()}`;

    return NextResponse.json({ data: { roomId, message: "Video room created" } }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/consultations/create-room]", error);
    return NextResponse.json({ error: "Room creation failed" }, { status: 500 });
  }
}
