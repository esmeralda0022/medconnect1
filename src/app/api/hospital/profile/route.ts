import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getAuthUserFromRequest } from "@/lib/auth";

const HospitalProfileSchema = z.object({
  name: z.string().min(1, "Name is required"),
  phone: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
});

export async function GET(request: NextRequest) {
  try {
    const authUser = getAuthUserFromRequest(request);
    if (!authUser || authUser.role !== "HOSPITAL") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const profile = await db.hospitalProfile.findUnique({
      where: { userId: authUser.userId },
    });

    if (!profile) return NextResponse.json({ error: "Hospital profile not found" }, { status: 404 });

    return NextResponse.json({ data: profile });
  } catch (error) {
    console.error("[GET /api/hospital/profile]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const authUser = getAuthUserFromRequest(request);
    if (!authUser || authUser.role !== "HOSPITAL") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = HospitalProfileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request payload", details: parsed.error.format() }, { status: 400 });
    }

    const updated = await db.hospitalProfile.update({
      where: { userId: authUser.userId },
      data: parsed.data,
    });

    return NextResponse.json({ data: updated, message: "Profile updated successfully" });
  } catch (error) {
    console.error("[PUT /api/hospital/profile]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
