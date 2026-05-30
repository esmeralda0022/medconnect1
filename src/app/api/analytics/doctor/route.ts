import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { createClient } from "@/lib/supabase/server";
import { startOfDay, subDays, format, eachDayOfInterval } from "date-fns";

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user: supabaseUser } } = await supabase.auth.getUser();

    if (!supabaseUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get internal DB user
    const dbUser = await db.user.findUnique({
      where: { supabaseId: supabaseUser.id },
    });

    if (!dbUser) {
      return NextResponse.json({ error: "User profile not found" }, { status: 404 });
    }

    // Get doctor profile
    const doctor = await db.doctorProfile.findUnique({
      where: { userId: dbUser.id },
    });

    if (!doctor) {
      return NextResponse.json({ error: "Doctor profile not found" }, { status: 404 });
    }

    const today = new Date();
    const thirtyDaysAgo = subDays(today, 30);

    // 1. Fetch Appointments for the last 30 days
    const appointments = await db.appointment.findMany({
      where: {
        doctorId: doctor.id,
        createdAt: {
          gte: thirtyDaysAgo
        }
      },
      select: {
        createdAt: true,
        fee: true,
        status: true,
        isPaid: true
      }
    });

    // 2. Process Time Series Data (Daily Earnings & Volume)
    const dailyRange = eachDayOfInterval({
      start: startOfDay(thirtyDaysAgo),
      end: startOfDay(today)
    });

    const timeline = dailyRange.map(day => {
      const dayStr = format(day, "yyyy-MM-dd");
      const dayApps = appointments.filter(a => format(a.createdAt, "yyyy-MM-dd") === dayStr);
      
      const earnings = dayApps.reduce((sum, a) => sum + (a.isPaid ? (a.fee || 0) : 0), 0);
      const volume = dayApps.length;

      return {
        date: format(day, "MMM dd"),
        earnings,
        volume
      };
    });

    // 3. Status Breakdown
    const statusCounts = appointments.reduce((acc: any, app) => {
      acc[app.status] = (acc[app.status] || 0) + 1;
      return acc;
    }, {});

    const statusData = Object.entries(statusCounts).map(([name, value]) => ({
      name,
      value
    }));

    // 4. Summary Stats
    const totalEarnings = appointments.reduce((sum, a) => sum + (a.isPaid ? (a.fee || 0) : 0), 0);
    const totalPatients = appointments.length;
    const completionRate = appointments.length > 0 
      ? (appointments.filter(a => a.status === "COMPLETED").length / appointments.length) * 100 
      : 0;

    return NextResponse.json({ 
      data: {
        timeline,
        statusData,
        stats: {
          totalEarnings,
          totalPatients,
          completionRate: Math.round(completionRate)
        }
      } 
    }, { status: 200 });

  } catch (error) {
    console.error("[GET /api/analytics/doctor]", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
