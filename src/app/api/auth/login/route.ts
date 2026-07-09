import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { verifyPassword, signToken, setAuthCookie } from "@/lib/auth";

const LoginSchema = z.object({
  email:    z.string().email(),
  password: z.string().min(1),
  role:     z.enum(["PATIENT", "DOCTOR", "HOSPITAL"]).default("PATIENT"),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = LoginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 400 });
    }

    const { email, password, role } = parsed.data;

    const user = await db.user.findUnique({ where: { email } });

    if (!user || !user.passwordHash) {
      return NextResponse.json({ error: "No account found with this email." }, { status: 401 });
    }

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) {
      return NextResponse.json({ error: "Incorrect password." }, { status: 401 });
    }

    // Role enforcement — prevent cross-role login
    if (user.role !== role) {
      return NextResponse.json({
        error: `This account is registered as a ${user.role.charAt(0) + user.role.slice(1).toLowerCase()}. Please use the correct login page.`,
        correctRole: user.role,
      }, { status: 403 });
    }

    const token = signToken({ userId: user.id, email: user.email!, role: user.role, name: user.name });
    await setAuthCookie(token);

    return NextResponse.json({
      data: { id: user.id, name: user.name, email: user.email, role: user.role },
    });

  } catch (error) {
    console.error("[POST /api/auth/login]", error);
    return NextResponse.json({ error: "Login failed" }, { status: 500 });
  }
}
