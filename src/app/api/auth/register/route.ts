/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars */
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { hashPassword, signToken, setAuthCookie } from "@/lib/auth";

const RegisterSchema = z.object({
  name:     z.string().min(2),
  email:    z.string().email(),
  password: z.string().min(6),
  role:     z.enum(["PATIENT", "DOCTOR", "HOSPITAL"]).default("PATIENT"),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = RegisterSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 });
    }

    const { name, email, password, role } = parsed.data;

    // Check existing
    const existing = await db.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists.", existingRole: existing.role },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);

    const user = await db.user.create({
      data: {
        supabaseId: `local-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        email,
        name,
        passwordHash,
        role,
      },
    });

    const token = signToken({ userId: user.id, email: user.email!, role: user.role, name: user.name });
    await setAuthCookie(token);

    return NextResponse.json({
      data: { id: user.id, name: user.name, email: user.email, role: user.role },
    }, { status: 201 });

  } catch (error) {
    console.error("[POST /api/auth/register]", error);
    return NextResponse.json({ error: "Registration failed" }, { status: 500 });
  }
}
