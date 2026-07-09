import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthUserFromRequest } from "@/lib/auth";
import { startOfDay, subDays, format, eachDayOfInterval } from "date-fns";

export async function GET(request: NextRequest) {
  try {
    const authUser = getAuthUserFromRequest(request);
    if (!authUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const doctor = await db.doctorProfile.findUnique({ where: { userId: authUser.userId } });
    if (!doctor) return NextResponse.json({ error: "Doctor profile not found" }, { status: 404 });

    const today = new Date();
    const thirtyDaysAgo = subDays(today, 30);

    const appointments = await db.appointment.findMany({
      where: { doctorId: doctor.id, createdAt: { gte: thirtyDaysAgo } },
      select: { createdAt: true, fee: true, status: true, isPaid: true },
    });

    const dailyRange = eachDayOfInterval({ start: startOfDay(thirtyDaysAgo), end: startOfDay(today) });
    const timeline = dailyRange.map(day => {
      const dayStr = format(day, "yyyy-MM-dd");
      const dayApps = appointments.filter(a => format(a.createdAt, "yyyy-MM-dd") === dayStr);
      return { date: format(day, "MMM dd"), earnings: dayApps.reduce((s, a) => s + (a.isPaid ? (a.fee || 0) : 0), 0), volume: dayApps.length };
    });

    const statusCounts = appointments.reduce((acc: any, a) => { acc[a.status] = (acc[a.status] || 0) + 1; return acc; }, {});
    const statusData = Object.entries(statusCounts).map(([name, value]) => ({ name, value }));
    const totalEarnings = appointments.reduce((s, a) => s + (a.isPaid ? (a.fee || 0) : 0), 0);
    const completionRate = appointments.length > 0 ? (appointments.filter(a => a.status === "COMPLETED").length / appointments.length) * 100 : 0;

    return NextResponse.json({ data: { timeline, statusData, stats: { totalEarnings, totalPatients: appointments.length, completionRate: Math.round(completionRate) } } });
  } catch (error) {
    console.error("[GET /api/analytics/doctor]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
