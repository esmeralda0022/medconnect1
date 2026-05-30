import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const specs = searchParams.get("specializations"); // Comma separated
    const city = searchParams.get("city");

    if (!specs) {
      // Return all doctors if no specific search
      const doctors = await db.doctorProfile.findMany({
        include: { user: true },
        take: 10,
        orderBy: { experience: "desc" },
      });
      return NextResponse.json({ data: doctors });
    }

    const specList = specs.split(",").map((s) => s.trim());

    // Since we are on SQLite and specializations is a JSON string, 
    // we use a simple keyword search fallback.
    // In Sprint 3+ with PostgreS, this will use pgvector.
    const doctors = await db.doctorProfile.findMany({
      where: {
        AND: [
          city ? { city: { contains: city } } : {},
          {
            OR: specList.map((spec) => ({
              specializations: { contains: spec },
            })),
          },
        ],
      },
      include: { user: true },
      orderBy: [
        { experience: "desc" },
      ],
      take: 20,
    });

    return NextResponse.json({ data: doctors });
  } catch (error) {
    console.error("[GET /api/doctors/search]", error);
    return NextResponse.json(
      { error: "Internal server error", code: "INTERNAL_ERROR" },
      { status: 500 }
    );
  }
}
