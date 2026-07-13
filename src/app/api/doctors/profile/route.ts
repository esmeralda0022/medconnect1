import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getAuthUserFromRequest } from "@/lib/auth";

const OnboardingSchema = z.object({
  registrationNumber: z.string().min(4),
  specializations: z.array(z.string()).min(1),
  qualifications: z.array(z.string()).min(1),
  experience: z.number().min(0),
  about: z.string().min(50),
  consultationFee: z.number().min(0),
  city: z.string().min(2),
  languages: z.array(z.string()).min(1),
});

export async function POST(request: NextRequest) {
  try {
    const authUser = getAuthUserFromRequest(request);
    if (!authUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const parsed = OnboardingSchema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Invalid data", details: parsed.error.format() }, { status: 400 });

    const data = parsed.data;
    if (authUser.role !== "DOCTOR") return NextResponse.json({ error: "Only doctors can complete onboarding" }, { status: 403 });

    const profile = await db.doctorProfile.upsert({
      where: { userId: authUser.userId },
      update: { registrationNumber: data.registrationNumber, specializations: data.specializations, qualifications: data.qualifications, experience: data.experience, about: data.about, consultationFee: data.consultationFee, city: data.city, languages: data.languages, isAvailable: true, isVerified: true },
      create: { userId: authUser.userId, registrationNumber: data.registrationNumber, specializations: data.specializations, qualifications: data.qualifications, experience: data.experience, about: data.about, consultationFee: data.consultationFee, city: data.city, languages: data.languages, isAvailable: true, isVerified: true },
    });

    return NextResponse.json({ data: profile });
  } catch (error) {
    console.error("[POST /api/doctors/profile]", error);
    return NextResponse.json({ error: "Failed to update profile" }, { status: 500 });
  }
}
