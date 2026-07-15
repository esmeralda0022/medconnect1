import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getAuthUserFromRequest } from "@/lib/auth";

const DoctorProfileSchema = z.object({
  specializations: z.array(z.string()).default([]),
  qualifications: z.array(z.string()).default([]),
  experience: z.number().int().min(0).default(0),
  about: z.string().optional().nullable(),
  languages: z.array(z.string()).default(["English"]),
  consultationFee: z.number().min(0).default(500),
  videoConsultFee: z.number().min(0).optional().nullable(),
  city: z.string().optional().nullable(),
  state: z.string().optional().nullable(),
  address: z.string().optional().nullable(),
});

export async function POST(request: NextRequest) {
  try {
    const authUser = getAuthUserFromRequest(request);
    if (!authUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const parsed = DoctorProfileSchema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Invalid data" }, { status: 400 });

    const data = parsed.data;
    const user = await db.user.findUnique({ where: { id: authUser.userId } });
    if (!user || user.role !== "DOCTOR") return NextResponse.json({ error: "Only doctors can update this profile" }, { status: 403 });

    const doctorProfile = await db.doctorProfile.upsert({
      where: { userId: user.id },
      update: { 
        specializations: data.specializations,
        qualifications: data.qualifications,
        experience: data.experience,
        about: data.about,
        languages: data.languages,
        consultationFee: data.consultationFee,
        videoConsultFee: data.videoConsultFee,
        city: data.city,
        state: data.state,
        address: data.address
      },
      create: { 
        userId: user.id,
        specializations: data.specializations,
        qualifications: data.qualifications,
        experience: data.experience,
        about: data.about,
        languages: data.languages,
        consultationFee: data.consultationFee,
        videoConsultFee: data.videoConsultFee,
        city: data.city,
        state: data.state,
        address: data.address
      },
    });

    return NextResponse.json({ data: doctorProfile });
  } catch (error) {
    console.error("[POST /api/doctor/profile]", error);
    return NextResponse.json({ error: "Failed to update profile" }, { status: 500 });
  }
}
