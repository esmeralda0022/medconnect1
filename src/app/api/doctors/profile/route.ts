import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { createClient } from "@/lib/supabase/server";

const OnboardingSchema = z.object({
  registrationNumber: z.string().min(4, "Registration number is required"),
  specializations: z.array(z.string()).min(1, "Choose at least one specialization"),
  qualifications: z.array(z.string()).min(1, "Choose at least one qualification"),
  experience: z.number().min(0),
  about: z.string().min(50, "About info should be at least 50 characters"),
  consultationFee: z.number().min(0),
  city: z.string().min(2),
  languages: z.array(z.string()).min(1),
});

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user: supabaseUser } } = await supabase.auth.getUser();

    if (!supabaseUser) {
      return NextResponse.json({ error: "Unauthorized", code: "UNAUTHORIZED" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = OnboardingSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid data", details: parsed.error.format() }, { status: 400 });
    }

    const data = parsed.data;

    // Get the User record from the DB
    const user = await db.user.findUnique({
      where: { supabaseId: supabaseUser.id },
    });

    if (!user || user.role !== "DOCTOR") {
      return NextResponse.json({ error: "Only doctors can complete onboarding" }, { status: 403 });
    }

    // Upsert or Create Doctor Profile
    const doctorProfile = await db.doctorProfile.upsert({
      where: { userId: user.id },
      update: {
        registrationNumber: data.registrationNumber,
        specializations: JSON.stringify(data.specializations),
        qualifications: JSON.stringify(data.qualifications),
        experience: data.experience,
        about: data.about,
        consultationFee: data.consultationFee,
        city: data.city,
        languages: JSON.stringify(data.languages),
        isAvailable: true,
      },
      create: {
        userId: user.id,
        registrationNumber: data.registrationNumber,
        specializations: JSON.stringify(data.specializations),
        qualifications: JSON.stringify(data.qualifications),
        experience: data.experience,
        about: data.about,
        consultationFee: data.consultationFee,
        city: data.city,
        languages: JSON.stringify(data.languages),
        isAvailable: true,
      },
    });

    return NextResponse.json({ data: doctorProfile }, { status: 200 });
  } catch (error) {
    console.error("[POST /api/doctors/profile]", error);
    return NextResponse.json({ error: "Failed to update profile", code: "INTERNAL_ERROR" }, { status: 500 });
  }
}
