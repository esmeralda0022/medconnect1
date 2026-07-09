import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthUserFromRequest } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const authUser = getAuthUserFromRequest(request);
    if (!authUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { appointmentId, vitals, diagnosis, symptoms, medications, instructions, followUpDate } = await request.json();

    const appointment = await db.appointment.findUnique({ where: { id: appointmentId }, include: { doctor: true } });
    if (!appointment) return NextResponse.json({ error: "Appointment not found" }, { status: 404 });

    if (appointment.doctor.userId !== authUser.userId) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const result = await db.$transaction(async (tx: any) => {
      const record = await tx.medicalRecord.create({
        data: { appointmentId: appointment.id, patientId: appointment.patientId, doctorId: appointment.doctorId, vitals, diagnosis, symptoms, medications, instructions, followUpDate: followUpDate ? new Date(followUpDate) : null, isSigned: true, signedAt: new Date() },
      });
      await tx.appointment.update({ where: { id: appointment.id }, data: { status: "COMPLETED", isCompleted: true, completedAt: new Date() } });
      return record;
    });

    return NextResponse.json({ data: result }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/records/create]", error);
    return NextResponse.json({ error: "Record creation failed" }, { status: 500 });
  }
}
