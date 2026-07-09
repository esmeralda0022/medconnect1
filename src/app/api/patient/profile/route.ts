import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getAuthUserFromRequest } from "@/lib/auth";

const ProfileSchema = z.object({
  dateOfBirth: z.string().optional().nullable(),
  gender: z.string().optional().nullable(),
  bloodGroup: z.string().optional().nullable(),
  allergies: z.array(z.string()).default([]),
  medicalHistory: z.array(z.string()).default([]),
  emergencyContact: z.string().optional().nullable(),
});

export async function POST(request: NextRequest) {
  try {
    const authUser = getAuthUserFromRequest(request);
    if (!authUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const parsed = ProfileSchema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Invalid data" }, { status: 400 });

    const data = parsed.data;
    const user = await db.user.findUnique({ where: { id: authUser.userId } });
    if (!user || user.role !== "PATIENT") return NextResponse.json({ error: "Only patients can update this profile" }, { status: 403 });

    const patientProfile = await db.patientProfile.upsert({
      where: { userId: user.id },
      update: { dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth) : null, gender: data.gender, bloodGroup: data.bloodGroup, allergies: data.allergies, medicalHistory: data.medicalHistory, emergencyContact: data.emergencyContact },
      create: { userId: user.id, dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth) : null, gender: data.gender, bloodGroup: data.bloodGroup, allergies: data.allergies, medicalHistory: data.medicalHistory, emergencyContact: data.emergencyContact },
    });

    return NextResponse.json({ data: patientProfile });
  } catch (error) {
    console.error("[POST /api/patient/profile]", error);
    return NextResponse.json({ error: "Failed to update profile" }, { status: 500 });
  }
}
