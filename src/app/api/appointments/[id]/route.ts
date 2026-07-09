import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { AppointmentStatus } from "@prisma/client";
import { getAuthUserFromRequest } from "@/lib/auth";

const UpdateStatusSchema = z.object({ status: z.nativeEnum(AppointmentStatus) });

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const authUser = getAuthUserFromRequest(request);

    const appointment = await db.appointment.findUnique({
      where: { id },
      include: {
        doctor: { include: { user: { select: { id: true, name: true, avatar: true } } } },
        patient: { select: { id: true, name: true, avatar: true, phone: true } },
        slot: true,
      },
    });

    if (!appointment) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const isDoctor = authUser && appointment.doctor.userId === authUser.userId;

    return NextResponse.json({
      data: {
        id: appointment.id, status: appointment.status, type: appointment.type,
        urgency: appointment.urgency, symptoms: appointment.symptoms,
        roomId: (appointment as any).roomId, isCompleted: appointment.isCompleted,
        isPaid: appointment.isPaid, fee: appointment.fee, isDoctor: !!isDoctor,
        doctor: { id: appointment.doctorId, user: appointment.doctor.user },
        patient: appointment.patient,
        slot: { date: appointment.slot.date, startTime: appointment.slot.startTime, endTime: appointment.slot.endTime },
      },
    });
  } catch (error) {
    console.error("[GET /api/appointments/[id]]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const parsed = UpdateStatusSchema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Invalid status" }, { status: 400 });

    const { status } = parsed.data;
    const appointment = await db.appointment.findUnique({ where: { id }, include: { slot: true } });
    if (!appointment) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const updated = await db.$transaction(async (tx) => {
      const appt = await tx.appointment.update({
        where: { id },
        data: { status, ...(status === "COMPLETED" ? { isCompleted: true, completedAt: new Date() } : {}) },
      });
      if (status === "CANCELLED" || status === "NO_SHOW") {
        await tx.doctorSlot.update({ where: { id: appointment.slotId }, data: { isAvailable: true } });
      }
      return appt;
    });

    return NextResponse.json({ data: updated });
  } catch (error) {
    console.error("[PATCH /api/appointments/[id]]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
