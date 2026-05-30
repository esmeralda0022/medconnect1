import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { createClient } from "@/lib/supabase/server";

const BookingSchema = z.object({
  doctorId: z.string(),
  slotId: z.string(),
  patientName: z.string().min(2),
  patientPhone: z.string().min(10),
  symptoms: z.string().optional(),
  urgency: z.enum(["LOW", "MODERATE", "HIGH", "EMERGENCY"]).default("LOW"),
  type: z.enum(["IN_PERSON", "VIDEO", "PHONE"]).default("IN_PERSON"),
});

// POST /api/appointments — book an appointment
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = BookingSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0].message, code: "VALIDATION_ERROR" },
        { status: 400 }
      );
    }

    const { doctorId, slotId, patientName, patientPhone, symptoms, urgency, type } =
      parsed.data;

    // Run as a transaction to prevent double-booking
    const result = await db.$transaction(async (tx) => {
      // 1. Lock and verify slot is still available
      const slot = await tx.doctorSlot.findUnique({ where: { id: slotId } });

      if (!slot) throw new Error("SLOT_NOT_FOUND");
      if (!slot.isAvailable || slot.isBlocked) throw new Error("SLOT_UNAVAILABLE");
      if (slot.doctorId !== doctorId) throw new Error("SLOT_DOCTOR_MISMATCH");

      // 2. Find-or-create patient user (anonymous booking for MVP)
      let patient = await tx.user.findFirst({
        where: { phone: patientPhone },
      });

      if (!patient) {
        patient = await tx.user.create({
          data: {
            supabaseId: `anon-${Date.now()}-${Math.random().toString(36).slice(2)}`,
            name: patientName,
            phone: patientPhone,
            role: "PATIENT",
          },
        });
      }

      // 3. Create appointment
      const appointment = await tx.appointment.create({
        data: {
          patientId: patient.id,
          doctorId,
          slotId,
          status: "PENDING",
          type,
          urgency,
          symptoms,
          fee: (await tx.doctorProfile.findUnique({ where: { id: doctorId } }))
            ?.consultationFee,
        },
        include: {
          doctor: { include: { user: { select: { name: true } } } },
          slot: true,
        },
      });

      // 4. Mark slot as booked
      await tx.doctorSlot.update({
        where: { id: slotId },
        data: { isAvailable: false },
      });

      return { appointment, patient };
    });

    return NextResponse.json(
      {
        data: {
          appointmentId: result.appointment.id,
          status: result.appointment.status,
          doctor: result.appointment.doctor.user.name,
          date: result.appointment.slot.date,
          time: result.appointment.slot.startTime,
          fee: result.appointment.fee,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "INTERNAL_ERROR";

    if (message === "SLOT_NOT_FOUND")
      return NextResponse.json({ error: "Slot not found", code: "NOT_FOUND" }, { status: 404 });
    if (message === "SLOT_UNAVAILABLE")
      return NextResponse.json(
        { error: "Slot is already booked", code: "CONFLICT" },
        { status: 409 }
      );

    console.error("[POST /api/appointments]", error);
    return NextResponse.json(
      { error: "Internal server error", code: "INTERNAL_ERROR" },
      { status: 500 }
    );
  }
}

// GET /api/appointments?phone=xxx
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const phone = searchParams.get("phone");
    const status = searchParams.get("status");

    let userId: string | undefined;

    if (phone) {
      const user = await db.user.findFirst({ where: { phone } });
      if (user) userId = user.id;
    } else {
      // Try session
      const supabase = await createClient();
      const { data: { user: supabaseUser } } = await supabase.auth.getUser();
      if (supabaseUser) {
        const user = await db.user.findUnique({ where: { supabaseId: supabaseUser.id } });
        if (user) userId = user.id;
      }
    }

    if (!userId) {
      return NextResponse.json({ data: [] });
    }

    const appointments = await db.appointment.findMany({
      where: {
        patientId: userId,
        ...(status && { status: status as any }),
      },
      include: {
        doctor: { include: { user: { select: { name: true, avatar: true } } } },
        slot: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      data: appointments.map((a) => ({
        id: a.id,
        status: a.status,
        type: a.type,
        urgency: a.urgency,
        doctorName: a.doctor.user.name,
        doctorAvatar: a.doctor.user.avatar,
        specializations: JSON.parse(a.doctor.specializations || "[]"),
        date: a.slot.date.toISOString(),
        time: a.slot.startTime,
        fee: a.fee,
        isPaid: a.isPaid,
        symptoms: a.symptoms,
        createdAt: a.createdAt.toISOString(),
      })),
    });
  } catch (error) {
    console.error("[GET /api/appointments]", error);
    return NextResponse.json(
      { error: "Internal server error", code: "INTERNAL_ERROR" },
      { status: 500 }
    );
  }
}
