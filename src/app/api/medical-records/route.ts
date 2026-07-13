import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getAuthUserFromRequest } from "@/lib/auth";

const MedicalRecordSchema = z.object({
  appointmentId: z.string(),
  diagnosis: z.string().min(1, "Diagnosis is required"),
  symptoms: z.string().optional(),
  medications: z.array(
    z.object({
      name: z.string(),
      dosage: z.string(),
      frequency: z.string(),
      duration: z.string(),
    })
  ).default([]),
  instructions: z.string().optional(),
  followUpDate: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const authUser = getAuthUserFromRequest(request);
    if (!authUser || authUser.role !== "DOCTOR") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const doctorProfile = await db.doctorProfile.findUnique({ where: { userId: authUser.userId } });
    if (!doctorProfile) {
      return NextResponse.json({ error: "Doctor profile not found" }, { status: 404 });
    }

    const parsed = MedicalRecordSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
    }

    const { appointmentId, diagnosis, symptoms, medications, instructions, followUpDate } = parsed.data;

    // Verify appointment belongs to this doctor
    const appointment = await db.appointment.findUnique({ where: { id: appointmentId } });
    if (!appointment) return NextResponse.json({ error: "Appointment not found" }, { status: 404 });
    if (appointment.doctorId !== doctorProfile.id) {
      return NextResponse.json({ error: "Unauthorized to update this appointment" }, { status: 403 });
    }

    const record = await db.$transaction(async (tx) => {
      // 1. Create or Update Medical Record
      const medicalRecord = await tx.medicalRecord.upsert({
        where: { appointmentId },
        update: {
          diagnosis,
          symptoms,
          medications,
          instructions,
          followUpDate: followUpDate ? new Date(followUpDate) : null,
        },
        create: {
          appointmentId,
          patientId: appointment.patientId,
          doctorId: doctorProfile.id,
          diagnosis,
          symptoms,
          medications,
          instructions,
          followUpDate: followUpDate ? new Date(followUpDate) : null,
          isSigned: true, // Auto-signed by doctor
          signedAt: new Date(),
        }
      });

      // 2. Mark appointment as completed
      await tx.appointment.update({
        where: { id: appointmentId },
        data: { 
          status: "COMPLETED", 
          isCompleted: true, 
          completedAt: new Date() 
        }
      });

      return medicalRecord;
    });

    return NextResponse.json({ data: record }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/medical-records]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
