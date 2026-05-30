import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { createClient } from "@/lib/supabase/server";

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
    const supabase = await createClient();
    const { data: { user: supabaseUser } } = await supabase.auth.getUser();

    if (!supabaseUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = ProfileSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid data", details: parsed.error.format() }, { status: 400 });
    }

    const data = parsed.data;

    // Get the User record
    const user = await db.user.findUnique({
      where: { supabaseId: supabaseUser.id },
    });

    if (!user || user.role !== "PATIENT") {
      return NextResponse.json({ error: "Only patients can update this profile" }, { status: 403 });
    }

    // Upsert Patient Profile
    const patientProfile = await db.patientProfile.upsert({
      where: { userId: user.id },
      update: {
        dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth) : null,
        gender: data.gender,
        bloodGroup: data.bloodGroup,
        allergies: JSON.stringify(data.allergies),
        medicalHistory: JSON.stringify(data.medicalHistory),
        emergencyContact: data.emergencyContact,
      },
      create: {
        userId: user.id,
        dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth) : null,
        gender: data.gender,
        bloodGroup: data.bloodGroup,
        allergies: JSON.stringify(data.allergies),
        medicalHistory: JSON.stringify(data.medicalHistory),
        emergencyContact: data.emergencyContact,
      },
    });


    return NextResponse.json({ data: patientProfile }, { status: 200 });
  } catch (error) {
    console.error("[POST /api/patient/profile]", error);
    return NextResponse.json({ error: "Failed to update profile", code: "INTERNAL_ERROR" }, { status: 500 });
  }
}
