import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthUserFromRequest } from "@/lib/auth";

// GET /api/doctor/patients/[id]/records — get all medical records for a specific patient (doctor view)
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authUser = getAuthUserFromRequest(request);
    if (!authUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (authUser.role !== "DOCTOR") return NextResponse.json({ error: "Doctors only" }, { status: 403 });

    const { id: patientId } = await params;

    const doctor = await db.doctorProfile.findUnique({ where: { userId: authUser.userId } });
    if (!doctor) return NextResponse.json({ error: "Doctor profile not found" }, { status: 404 });

    // Only show records created by this doctor for this patient
    const records = await db.medicalRecord.findMany({
      where: { patientId, doctorId: doctor.id },
      include: {
        appointment: { select: { type: true, status: true, slot: { select: { date: true, startTime: true } } } },
      },
      orderBy: { createdAt: "desc" },
    });

    const patient = await db.user.findUnique({
      where: { id: patientId },
      include: { patientProfile: true },
      omit: { passwordHash: true },
    } as any);

    return NextResponse.json({ data: { patient, records } });
  } catch (error) {
    console.error("[GET /api/doctor/patients/[id]/records]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
