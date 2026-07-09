import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthUserFromRequest } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    const authUser = getAuthUserFromRequest(request);
    if (!authUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const records = await db.medicalRecord.findMany({
      where: { patientId: authUser.userId },
      include: { doctor: { include: { user: { select: { name: true, avatar: true } } } }, appointment: { select: { type: true, status: true } } },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ data: records });
  } catch (error) {
    console.error("[GET /api/records/patient]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
