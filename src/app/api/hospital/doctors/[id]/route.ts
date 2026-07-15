import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getAuthUserFromRequest } from "@/lib/auth";

const DoctorProfileEditSchema = z.object({
  consultationFee: z.number().optional(),
  videoConsultFee: z.number().optional(),
  experience: z.number().optional(),
  about: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  address: z.string().optional(),
});

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const authUser = getAuthUserFromRequest(request);
    if (!authUser || authUser.role !== "HOSPITAL") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const hospital = await db.hospitalProfile.findUnique({
      where: { userId: authUser.userId },
    });
    if (!hospital) return NextResponse.json({ error: "Hospital not found" }, { status: 404 });

    const doctor = await db.doctorProfile.findUnique({
      where: { id },
      include: { user: true },
    });

    if (!doctor) return NextResponse.json({ error: "Doctor not found" }, { status: 404 });
    if (doctor.hospitalId !== hospital.id) {
      return NextResponse.json({ error: "Doctor does not belong to your hospital" }, { status: 403 });
    }

    return NextResponse.json({ data: doctor });
  } catch (error) {
    console.error("[GET /api/hospital/doctors/[id]]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const authUser = getAuthUserFromRequest(request);
    if (!authUser || authUser.role !== "HOSPITAL") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const hospital = await db.hospitalProfile.findUnique({
      where: { userId: authUser.userId },
    });
    if (!hospital) return NextResponse.json({ error: "Hospital not found" }, { status: 404 });

    const doctor = await db.doctorProfile.findUnique({ where: { id } });
    if (!doctor) return NextResponse.json({ error: "Doctor not found" }, { status: 404 });
    
    if (doctor.hospitalId !== hospital.id) {
      return NextResponse.json({ error: "Doctor does not belong to your hospital" }, { status: 403 });
    }

    const body = await request.json();
    const parsed = DoctorProfileEditSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid data", details: parsed.error.format() }, { status: 400 });
    }

    const updated = await db.doctorProfile.update({
      where: { id },
      data: parsed.data,
    });

    return NextResponse.json({ data: updated, message: "Doctor profile updated successfully" });
  } catch (error) {
    console.error("[PATCH /api/hospital/doctors/[id]]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
