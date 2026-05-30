import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { createClient } from "@/lib/supabase/server";
import { format } from "date-fns";

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user: supabaseUser } } = await supabase.auth.getUser();

    if (!supabaseUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await db.user.findUnique({
      where: { supabaseId: supabaseUser.id },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Fetch medical records for the patient
    const records = await (db as any).medicalRecord.findMany({
      where: { patientId: user.id },
      orderBy: { createdAt: "asc" },
      select: {
        createdAt: true,
        vitals: true
      }
    });

    // Process vitals into time series
    const healthData = records.map((record: any) => {
      const vitals = JSON.parse(record.vitals as string || "{}");
      
      // Extract systolic and diastolic from BP string like "120/80"
      const bpMatch = (vitals.bp || "").match(/(\d+)\/(\d+)/);
      const systolic = bpMatch ? parseInt(bpMatch[1]) : null;
      const diastolic = bpMatch ? parseInt(bpMatch[2]) : null;

      return {
        date: format(record.createdAt, "MMM dd"),
        weight: parseFloat(vitals.weight) || null,
        pulse: parseInt(vitals.pulse) || null,
        temp: parseFloat(vitals.temp) || null,
        systolic,
        diastolic
      };
    });
    
    const healthHistory = healthData.filter((d: any) => d.systolic || d.pulse || d.weight || d.temp);

    return NextResponse.json({ data: healthHistory }, { status: 200 });
  } catch (error) {
    console.error("[GET /api/analytics/patient/health]", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
