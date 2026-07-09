import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthUserFromRequest } from "@/lib/auth";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authUser = getAuthUserFromRequest(request);
    if (!authUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = await params;

    const record = await db.medicalRecord.findUnique({
      where: { id },
      include: {
        doctor: { include: { user: { select: { id: true, name: true, avatar: true } } } },
        appointment: true,
      },
    });

    if (!record) return NextResponse.json({ error: "Medical record not found" }, { status: 404 });

    // Only patient or the creating doctor can view
    const doctorProfile = await db.doctorProfile.findUnique({ where: { userId: authUser.userId } });
    const isPatient = record.patientId === authUser.userId;
    const isDoctor = doctorProfile?.id === record.doctorId;

    if (!isPatient && !isDoctor) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json({ data: record });
  } catch (error) {
    console.error("[GET /api/records/[id]]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
