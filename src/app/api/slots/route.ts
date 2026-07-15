import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getAuthUserFromRequest } from "@/lib/auth";

const CreateSlotsSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  slots: z.array(z.object({ startTime: z.string(), endTime: z.string() })),
});

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const doctorId = searchParams.get("doctorId");
    const dateStr = searchParams.get("date");

    if (!doctorId) return NextResponse.json({ error: "doctorId required" }, { status: 400 });

    const where: any = { isAvailable: true, isBlocked: false };

    if (doctorId === "me") {
      const authUser = getAuthUserFromRequest(request);
      if (!authUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      const profile = await db.doctorProfile.findUnique({ where: { userId: authUser.userId } });
      if (!profile) return NextResponse.json({ data: [] });
      where.doctorId = profile.id;
    } else {
      // Validate hospital admin access to this doctor
      const authUser = getAuthUserFromRequest(request);
      if (authUser?.role === "HOSPITAL") {
        const hospital = await db.hospitalProfile.findUnique({ where: { userId: authUser.userId } });
        const doctor = await db.doctorProfile.findUnique({ where: { id: doctorId } });
        if (!hospital || !doctor || doctor.hospitalId !== hospital.id) {
           return NextResponse.json({ error: "Forbidden" }, { status: 403 });
        }
      }
      where.doctorId = doctorId;
    }

    if (dateStr) {
      const date = new Date(dateStr);
      const nextDay = new Date(date);
      nextDay.setDate(nextDay.getDate() + 1);
      where.date = { gte: date, lt: nextDay };
    } else {
      const today = new Date(); today.setHours(0, 0, 0, 0);
      where.date = { gte: today };
    }

    const slots = await db.doctorSlot.findMany({ where, orderBy: [{ date: "asc" }, { startTime: "asc" }] });
    return NextResponse.json({ data: slots.map((s) => ({ id: s.id, date: s.date.toISOString(), startTime: s.startTime, endTime: s.endTime, duration: s.duration, isAvailable: s.isAvailable })) });
  } catch (error) {
    console.error("[GET /api/slots]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const authUser = getAuthUserFromRequest(request);
    if (!authUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const profile = await db.doctorProfile.findUnique({ where: { userId: authUser.userId } });
    if (!profile) return NextResponse.json({ error: "Doctor profile required" }, { status: 403 });

    const parsed = CreateSlotsSchema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 });

    const { date, slots, doctorId } = parsed.data as any; // Allow optional doctorId passing

    let targetDoctorId = profile?.id;
    if (authUser.role === "HOSPITAL" && doctorId) {
       const hospital = await db.hospitalProfile.findUnique({ where: { userId: authUser.userId } });
       const doctor = await db.doctorProfile.findUnique({ where: { id: doctorId } });
       if (!hospital || !doctor || doctor.hospitalId !== hospital.id) {
           return NextResponse.json({ error: "Forbidden" }, { status: 403 });
       }
       targetDoctorId = doctorId;
    }

    if (!targetDoctorId) return NextResponse.json({ error: "Doctor target not found" }, { status: 400 });

    const slotDate = new Date(date);

    const created = await db.doctorSlot.createMany({
      data: slots.map((s: any) => {
        const [sh, sm] = s.startTime.split(":").map(Number);
        const [eh, em] = s.endTime.split(":").map(Number);
        return { doctorId: targetDoctorId, date: slotDate, startTime: s.startTime, endTime: s.endTime, duration: (eh * 60 + em) - (sh * 60 + sm), isAvailable: true };
      }),
    });

    return NextResponse.json({ data: created }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/slots]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const authUser = getAuthUserFromRequest(request);
    if (!authUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const id = new URL(request.url).searchParams.get("id");
    if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });

    const slot = await db.doctorSlot.findUnique({ where: { id }, include: { doctor: { include: { user: true } } } });
    if (!slot) return NextResponse.json({ error: "Not found" }, { status: 404 });
    
    let isAllowed = slot.doctor.userId === authUser.userId;
    if (authUser.role === "HOSPITAL") {
       const hospital = await db.hospitalProfile.findUnique({ where: { userId: authUser.userId } });
       if (hospital && slot.doctor.hospitalId === hospital.id) isAllowed = true;
    }

    if (!isAllowed) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    if (!slot.isAvailable) return NextResponse.json({ error: "Cannot delete a booked slot" }, { status: 400 });

    await db.doctorSlot.delete({ where: { id } });
    return NextResponse.json({ message: "Slot deleted" });
  } catch (error) {
    console.error("[DELETE /api/slots]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
