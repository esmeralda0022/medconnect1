import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthUserFromRequest } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    const authUser = getAuthUserFromRequest(request);
    if (!authUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const hospital = await db.hospitalProfile.findUnique({ where: { userId: authUser.userId } });

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    const [doctorCount, appointmentsToday, totalAppointments] = await Promise.all([
      hospital
        ? db.doctorProfile.count({ where: { hospitalId: hospital.id } })
        : 0,
      hospital
        ? db.appointment.count({
            where: {
              doctor: { hospitalId: hospital.id },
              slot: { date: { gte: today, lt: tomorrow } },
            },
          })
        : 0,
      hospital
        ? db.appointment.count({ where: { doctor: { hospitalId: hospital.id } } })
        : 0,
    ]);

    return NextResponse.json({
      data: {
        doctorCount,
        appointmentsToday,
        totalAppointments,
        isVerified: hospital?.isVerified ?? false,
      },
    });
  } catch (error) {
    console.error("[GET /api/hospital/stats]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
