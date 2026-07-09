import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthUserFromRequest } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    const authUser = getAuthUserFromRequest(request);
    if (!authUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const doctor = await db.doctorProfile.findUnique({ where: { userId: authUser.userId } });
    if (!doctor) return NextResponse.json({ error: "Doctor profile not found" }, { status: 404 });

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");

    const appointments = await db.appointment.findMany({
      where: { doctorId: doctor.id, ...(status ? { status: status as any } : {}) },
      include: { patient: { select: { id: true, name: true, avatar: true, phone: true } }, slot: true },
      orderBy: { slot: { date: "asc" } },
      take: 50,
    });

    return NextResponse.json({ data: appointments });
  } catch (error) {
    console.error("[GET /api/appointments/doctor]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const authUser = getAuthUserFromRequest(request);
    if (!authUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const doctor = await db.doctorProfile.findUnique({ where: { userId: authUser.userId } });
    if (!doctor) return NextResponse.json({ error: "Doctor profile not found" }, { status: 404 });

    const { appointmentId, status } = await request.json();
    if (!appointmentId || !status) return NextResponse.json({ error: "appointmentId and status required" }, { status: 400 });

    const appointment = await db.appointment.findUnique({ where: { id: appointmentId } });
    if (!appointment || appointment.doctorId !== doctor.id) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const updated = await db.$transaction(async (tx) => {
      const appt = await tx.appointment.update({
        where: { id: appointmentId },
        data: { status, ...(status === "COMPLETED" ? { isCompleted: true, completedAt: new Date() } : {}) },
      });
      if (status === "CANCELLED" || status === "NO_SHOW") {
        await tx.doctorSlot.update({ where: { id: appointment.slotId }, data: { isAvailable: true } });
      }
      return appt;
    });

    return NextResponse.json({ data: updated });
  } catch (error) {
    console.error("[PATCH /api/appointments/doctor]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
