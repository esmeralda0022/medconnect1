import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthUserFromRequest } from "@/lib/auth";

export async function POST(request: NextRequest) {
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

    const { email } = await request.json();

    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    // Find the doctor by email
    const user = await db.user.findUnique({
      where: { email },
      include: { doctorProfile: true }
    });

    if (!user || !user.doctorProfile) {
      return NextResponse.json({ error: "No doctor found with this email" }, { status: 404 });
    }

    // Update the doctor's hospitalId
    const updatedDoctor = await db.doctorProfile.update({
      where: { id: user.doctorProfile.id },
      data: { hospitalId: hospital.id }
    });

    return NextResponse.json({ data: updatedDoctor, message: "Doctor affiliated successfully" });
  } catch (error) {
    console.error("[POST /api/hospital/doctors/invite]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
