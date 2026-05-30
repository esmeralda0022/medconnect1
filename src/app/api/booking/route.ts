import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { createClient } from "@/lib/supabase/server";
import HMS from "@100mslive/server-sdk";

const hms = new HMS.SDK(
  process.env.HMS_ACCESS_KEY || "mock_access_key",
  process.env.HMS_SECRET_KEY || "mock_secret_key"
);


const BookingSchema = z.object({
  slotId: z.string(),
  doctorId: z.string(),
  type: z.enum(["IN_PERSON", "VIDEO", "PHONE"]).default("IN_PERSON"),
  symptoms: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user: supabaseUser } } = await supabase.auth.getUser();

    if (!supabaseUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = BookingSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request", details: parsed.error.format() }, { status: 400 });
    }

    const { slotId, doctorId, type, symptoms } = parsed.data;

    // Get the User record
    const user = await db.user.findUnique({
      where: { supabaseId: supabaseUser.id },
    });

    if (!user || user.role !== "PATIENT") {
      return NextResponse.json({ error: "Only patients can book appointments" }, { status: 403 });
    }

    // Atomic transaction: Check slot + Create appointment + Mark slot
    const result = await db.$transaction(async (tx) => {
      // 1. Check if slot is available
      const slot = await tx.doctorSlot.findUnique({
        where: { id: slotId },
      });

      if (!slot) throw new Error("Slot not found");
      if (!slot.isAvailable) throw new Error("Slot is already booked");
      if (slot.doctorId !== doctorId) throw new Error("Slot does not belong to this doctor");

      // 2. Create the appointment
      const appointment = await tx.appointment.create({
        data: {
          patientId: user.id,
          doctorId: doctorId,
          slotId: slotId,
          status: "CONFIRMED", // For Sprint 3, we auto-confirm for now (no payment yet)
          type: type as any,
          symptoms: symptoms,
        },
      });

      // 3. Mark the slot as unavailable
      await tx.doctorSlot.update({
        where: { id: slotId },
        data: { isAvailable: false },
      });

      return appointment;
    });

    return NextResponse.json({ data: result }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/booking]", error);
    const message = error instanceof Error ? error.message : "Booking failed";
    return NextResponse.json(
      { error: message, code: "BOOKING_ERROR" },
      { status: 400 }
    );
  }
}
