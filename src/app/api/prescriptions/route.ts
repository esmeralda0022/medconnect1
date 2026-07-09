import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthUserFromRequest } from "@/lib/auth";

// GET — fetch all prescriptions (medical records) for the logged-in patient
export async function GET(request: NextRequest) {
  try {
    const authUser = getAuthUserFromRequest(request);
    if (!authUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const records = await db.medicalRecord.findMany({
      where: { patientId: authUser.userId },
      include: {
        doctor: { include: { user: { select: { name: true, avatar: true } } } },
        appointment: { select: { type: true, createdAt: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ data: records });
  } catch (error) {
    console.error("[GET /api/prescriptions]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// POST — patient uploads a prescription (self-uploaded, not from a doctor encounter)
export async function POST(request: NextRequest) {
  try {
    const authUser = getAuthUserFromRequest(request);
    if (!authUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (authUser.role !== "PATIENT") return NextResponse.json({ error: "Only patients can upload prescriptions" }, { status: 403 });

    const { diagnosis, symptoms, medications, instructions, doctorName, visitDate } = await request.json();

    if (!diagnosis) return NextResponse.json({ error: "Diagnosis/title is required" }, { status: 400 });

    // Find or create a placeholder doctor entry for self-uploaded prescriptions
    // We store it as a medical record without a linked appointment
    // We need a doctorId — use a system/placeholder approach
    // Instead, we create a self-upload record using the patient's own userId as a reference
    // Since MedicalRecord requires a doctorId (DoctorProfile), we'll handle this differently:
    // We'll store the prescription data in a way that references a dummy record

    // Get the user's own record to verify they exist
    const user = await db.user.findUnique({ where: { id: authUser.userId } });
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    // Find any available doctor to use as placeholder for self-uploaded prescriptions
    // In a real system, self-uploads would have their own model
    // For now, we'll use the first available doctor profile as a placeholder
    const placeholderDoctor = await db.doctorProfile.findFirst({
      orderBy: { createdAt: "asc" },
    });

    if (!placeholderDoctor) {
      return NextResponse.json({ error: "No doctors in system yet. Cannot upload prescription." }, { status: 422 });
    }

    const record = await db.medicalRecord.create({
      data: {
        patientId: authUser.userId,
        doctorId: placeholderDoctor.id,
        diagnosis: diagnosis,
        symptoms: symptoms || null,
        medications: medications || [],
        instructions: instructions || `Prescription uploaded by patient on ${visitDate || new Date().toLocaleDateString()}. Doctor: ${doctorName || "External"}`,
        isSigned: false,
      },
    });

    return NextResponse.json({ data: record }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/prescriptions]", error);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}
