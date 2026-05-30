import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { createClient } from "@/lib/supabase/server";

const LoginSchema = z.object({
  phone: z.string().optional(),
  email: z.string().email().optional(),
  name: z.string().min(2),
  role: z.enum(["PATIENT", "DOCTOR", "HOSPITAL"]).default("PATIENT"),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = LoginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid request", code: "VALIDATION_ERROR" },
        { status: 400 }
      );
    }

    const { phone, email, name, role } = parsed.data;
    const supabase = await createClient();

    // Get current Supabase session
    const {
      data: { user: supabaseUser },
    } = await supabase.auth.getUser();

    if (!supabaseUser) {
      return NextResponse.json(
        { error: "Not authenticated", code: "UNAUTHORIZED" },
        { status: 401 }
      );
    }

    // Upsert user in Prisma DB
    const user = await db.user.upsert({
      where: { supabaseId: supabaseUser.id },
      update: { name, updatedAt: new Date() },
      create: {
        supabaseId: supabaseUser.id,
        phone: phone ?? supabaseUser.phone ?? null,
        email: email ?? supabaseUser.email ?? null,
        name,
        role,
      },
    });

    return NextResponse.json({ data: user }, { status: 200 });
  } catch (error) {
    console.error("[POST /api/auth/login]", error);
    return NextResponse.json(
      { error: "Internal server error", code: "INTERNAL_ERROR" },
      { status: 500 }
    );
  }
}
