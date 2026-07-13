import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthUserFromRequest } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    const authUser = getAuthUserFromRequest(request);
    if (!authUser || authUser.role !== "HOSPITAL") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const hospital = await db.hospitalProfile.findUnique({
      where: { userId: authUser.userId }
    });

    if (!hospital) {
      return NextResponse.json({ error: "Hospital not found" }, { status: 404 });
    }

    const doctors = await db.doctorProfile.findMany({
      where: { hospitalId: hospital.id },
      include: {
        user: { select: { name: true, email: true, phone: true, avatar: true } },
      }
    });

    // Augment with some basic stats per doctor
    const enrichedDoctors = await Promise.all(doctors.map(async (doc) => {
      const appointments = await db.appointment.count({
        where: { doctorId: doc.id }
      });
      return {
        ...doc,
        totalAppointments: appointments
      };
    }));

    return NextResponse.json({ data: enrichedDoctors });
  } catch (error) {
    console.error("[GET /api/hospital/doctors]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
