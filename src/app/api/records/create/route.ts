import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user: supabaseUser } } = await supabase.auth.getUser();

    if (!supabaseUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { 
      appointmentId, 
      vitals, 
      diagnosis, 
      symptoms, 
      medications, 
      instructions, 
      followUpDate 
    } = await request.json();

    // 1. Fetch Appointment to get patient/doctor context
    const appointment = await db.appointment.findUnique({
      where: { id: appointmentId },
      include: { doctor: true }
    });

    if (!appointment) {
      return NextResponse.json({ error: "Appointment not found" }, { status: 404 });
    }

    // Security: Verify the caller is the assigned doctor
    const dbUser = await db.user.findUnique({
      where: { supabaseId: supabaseUser.id },
    });

    if (!dbUser || (appointment.doctor.userId !== dbUser.id && appointment.doctorId !== dbUser.id)) {
      return NextResponse.json({ error: "Forbidden: Only the assigned doctor can create records" }, { status: 403 });
    }

    // 2. Transaction: Create Record and Complete Appointment
    const result = await db.$transaction(async (tx: any) => {
      // Create the record
      const record = await tx.medicalRecord.create({
        data: {
          appointmentId: appointment.id,
          patientId: appointment.patientId,
          doctorId: appointment.doctorId,
          vitals: JSON.stringify(vitals),
          diagnosis,
          symptoms,
          medications: JSON.stringify(medications),
          instructions,
          followUpDate: followUpDate ? new Date(followUpDate) : null,
          isSigned: true,
          signedAt: new Date(),
        }
      });

      // Mark appointment as completed
      await tx.appointment.update({
        where: { id: appointment.id },
        data: { 
          status: "COMPLETED",
          isCompleted: true,
          completedAt: new Date()
        }
      });

      return record;
    });


    return NextResponse.json({ 
      message: "Medical record created successfully",
      data: result 
    }, { status: 201 });

  } catch (error) {
    console.error("[POST /api/records/create]", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Record creation failed" },
      { status: 500 }
    );
  }
}
