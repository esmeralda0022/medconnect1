import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthUserFromRequest } from "@/lib/auth";

// GET /api/doctor/patients — get all unique patients who had appointments with this doctor
export async function GET(request: NextRequest) {
  try {
    const authUser = getAuthUserFromRequest(request);
    if (!authUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (authUser.role !== "DOCTOR") return NextResponse.json({ error: "Doctors only" }, { status: 403 });

    const doctor = await db.doctorProfile.findUnique({ where: { userId: authUser.userId } });
    if (!doctor) return NextResponse.json({ error: "Doctor profile not found" }, { status: 404 });

    // Get all unique patients with their appointment history
    const appointments = await db.appointment.findMany({
      where: { doctorId: doctor.id },
      include: {
        patient: {
          include: { patientProfile: true },
        },
        slot: true,
        medicalRecord: {
          select: { id: true, diagnosis: true, createdAt: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    // Deduplicate patients, keeping latest appointment info
    const patientMap = new Map<string, any>();
    for (const appt of appointments) {
      const pid = appt.patient.id;
      if (!patientMap.has(pid)) {
        patientMap.set(pid, {
          id: appt.patient.id,
          name: appt.patient.name,
          email: appt.patient.email,
          phone: appt.patient.phone,
          avatar: appt.patient.avatar,
          profile: appt.patient.patientProfile,
          appointmentCount: 0,
          lastVisit: null,
          lastDiagnosis: null,
          appointments: [],
        });
      }
      const p = patientMap.get(pid);
      p.appointmentCount++;
      if (!p.lastVisit || new Date(appt.slot?.date) > new Date(p.lastVisit)) {
        p.lastVisit = appt.slot?.date;
        p.lastDiagnosis = appt.medicalRecord?.diagnosis || null;
      }
      p.appointments.push({
        id: appt.id,
        status: appt.status,
        type: appt.type,
        date: appt.slot?.date,
        time: appt.slot?.startTime,
        symptoms: appt.symptoms,
        medicalRecordId: appt.medicalRecord?.id || null,
      });
    }

    return NextResponse.json({ data: Array.from(patientMap.values()) });
  } catch (error) {
    console.error("[GET /api/doctor/patients]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
