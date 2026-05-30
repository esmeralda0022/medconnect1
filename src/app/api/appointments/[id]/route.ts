import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { AppointmentStatus } from "@prisma/client";
import { createClient } from "@/lib/supabase/server";

const UpdateStatusSchema = z.object({
  status: z.nativeEnum(AppointmentStatus),
});

// GET /api/appointments/[id] — fetch appointment with full detail for meeting page
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const appointment = await db.appointment.findUnique({
      where: { id },
      include: {
        doctor: { include: { user: { select: { id: true, name: true, avatar: true, supabaseId: true } } } },
        patient: { select: { id: true, name: true, avatar: true, phone: true } },
        slot: true,
      },
    });

    if (!appointment) {
      return NextResponse.json({ error: "Appointment not found" }, { status: 404 });
    }

    // Determine if the caller is the doctor (for role assignment in video room)
    const supabase = await createClient();
    const { data: { user: supabaseUser } } = await supabase.auth.getUser();
    const isDoctor = supabaseUser && appointment.doctor.user.supabaseId === supabaseUser.id;

    // Cast to any: Prisma client may not reflect latest schema fields (roomId, isCompleted, etc.)
    const appt = appointment as any;

    return NextResponse.json({
      data: {
        id: appt.id,
        status: appt.status,
        type: appt.type,
        urgency: appt.urgency,
        symptoms: appt.symptoms,
        roomId: appt.roomId,
        meetingLink: appt.meetingLink,
        isCompleted: appt.isCompleted,
        isPaid: appt.isPaid,
        fee: appt.fee,
        isDoctor: !!isDoctor,
        doctor: {
          id: appt.doctorId,
          user: appt.doctor.user,
        },
        patient: appt.patient,
        slot: {
          date: appt.slot.date,
          startTime: appt.slot.startTime,
          endTime: appt.slot.endTime,
        },
      },
    });
  } catch (error) {
    console.error(`[GET /api/appointments/[id]]`, error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const parsed = UpdateStatusSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid status", code: "VALIDATION_ERROR" },
        { status: 400 }
      );
    }

    const { status } = parsed.data;

    const appointment = await db.appointment.findUnique({
      where: { id },
      include: { slot: true },
    });

    if (!appointment) {
      return NextResponse.json(
        { error: "Appointment not found", code: "NOT_FOUND" },
        { status: 404 }
      );
    }

    const updated = await db.$transaction(async (tx) => {
      const appt = await tx.appointment.update({
        where: { id },
        data: {
          status,
          ...(status === "COMPLETED" ? { isCompleted: true, completedAt: new Date() } : {}),
        },
      });

      if (status === "CANCELLED" || status === "NO_SHOW") {
        await tx.doctorSlot.update({
          where: { id: appointment.slotId },
          data: { isAvailable: true },
        });
      }

      return appt;
    });

    return NextResponse.json({ data: updated });
  } catch (error) {
    console.error(`[PATCH /api/appointments/[id]]`, error);
    return NextResponse.json(
      { error: "Internal server error", code: "INTERNAL_ERROR" },
      { status: 500 }
    );
  }
}
