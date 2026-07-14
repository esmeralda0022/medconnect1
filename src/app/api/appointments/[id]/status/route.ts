import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getAuthUserFromRequest } from "@/lib/auth";
import { sendWhatsAppMessage } from "@/lib/notifications";

const StatusUpdateSchema = z.object({
  status: z.enum(["PENDING", "CONFIRMED", "IN_PROGRESS", "COMPLETED", "CANCELLED", "NO_SHOW"]),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authUser = getAuthUserFromRequest(request);
    if (!authUser || authUser.role !== "DOCTOR") {
      return NextResponse.json({ error: "Unauthorized. Only doctors can update status." }, { status: 403 });
    }

    const { id } = await params;
    const body = await request.json();
    const parsed = StatusUpdateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    const newStatus = parsed.data.status;

    const appointment = await db.appointment.findUnique({
      where: { id },
      include: { doctor: { include: { user: true } }, patient: true, slot: true },
    });

    if (!appointment) {
      return NextResponse.json({ error: "Appointment not found" }, { status: 404 });
    }

    if (appointment.doctor.userId !== authUser.userId) {
      return NextResponse.json({ error: "Unauthorized to update this appointment" }, { status: 403 });
    }

    // If starting a new appointment, complete any currently IN_PROGRESS appointment for this doctor today
    if (newStatus === "IN_PROGRESS") {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      await db.appointment.updateMany({
        where: {
          doctorId: appointment.doctorId,
          status: "IN_PROGRESS",
          slot: { date: { gte: today, lt: tomorrow } },
          id: { not: appointment.id },
        },
        data: { status: "COMPLETED" },
      });
    }

    const updated = await db.appointment.update({
      where: { id },
      data: { status: newStatus },
      include: { patient: true },
    });

    // Notify the NEXT patient in queue if status is IN_PROGRESS
    if (newStatus === "IN_PROGRESS") {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      const nextAppointments = await db.appointment.findMany({
        where: {
          doctorId: appointment.doctorId,
          slot: { date: { gte: today, lt: tomorrow } },
          status: "CONFIRMED",
        },
        include: { patient: true },
        orderBy: [{ slot: { startTime: "asc" } }],
        take: 1,
      });

      if (nextAppointments.length > 0) {
        const nextPatient = nextAppointments[0].patient;
        if (nextPatient.phone) {
          const msg = `Hi *${nextPatient.name}*, Dr. ${appointment.doctor.user.name} is wrapping up their current consultation. You are next in the queue! Please be ready.`;
          await sendWhatsAppMessage(nextPatient.phone, msg);
        }
      }
    }

    return NextResponse.json({ data: updated });
  } catch (error) {
    console.error("[PATCH /api/appointments/[id]/status]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
