import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthUserFromRequest } from "@/lib/auth";
import { format } from "date-fns";

export async function GET(request: NextRequest) {
  try {
    const authUser = getAuthUserFromRequest(request);
    if (!authUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const records = await db.medicalRecord.findMany({
      where: { patientId: authUser.userId },
      orderBy: { createdAt: "asc" },
      select: { createdAt: true, vitals: true },
    });

    const healthData = records.map((record) => {
      const vitals = (record.vitals as any) || {};
      const bpMatch = (vitals.bp || "").match(/(\d+)\/(\d+)/);
      return {
        date: format(record.createdAt, "MMM dd"),
        weight: parseFloat(vitals.weight) || null,
        pulse: parseInt(vitals.pulse) || null,
        temp: parseFloat(vitals.temp) || null,
        systolic: bpMatch ? parseInt(bpMatch[1]) : null,
        diastolic: bpMatch ? parseInt(bpMatch[2]) : null,
      };
    }).filter((d) => d.systolic || d.pulse || d.weight || d.temp);

    return NextResponse.json({ data: healthData });
  } catch (error) {
    console.error("[GET /api/analytics/patient/health]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
