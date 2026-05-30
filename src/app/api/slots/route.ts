import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { createClient } from "@/lib/supabase/server";

const CreateSlotsSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  slots: z.array(
    z.object({
      startTime: z.string().regex(/^\d{2}:\d{2}$/),
      endTime: z.string().regex(/^\d{2}:\d{2}$/),
    })
  ),
});

// GET /api/slots?doctorId=xxx&date=2025-03-30
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const doctorId = searchParams.get("doctorId");
    const dateStr = searchParams.get("date");

    if (!doctorId) {
      return NextResponse.json(
        { error: "doctorId is required", code: "VALIDATION_ERROR" },
        { status: 400 }
      );
    }

    const where: any = {
      doctorId,
      isAvailable: true,
      isBlocked: false,
    };

    if (dateStr) {
      const date = new Date(dateStr);
      const nextDay = new Date(date);
      nextDay.setDate(nextDay.getDate() + 1);
      where.date = { gte: date, lt: nextDay };
    } else {
      // Default to from today onwards
      const today = new Date();
      today.setHours(0,0,0,0);
      where.date = { gte: today };
    }

    const slots = await db.doctorSlot.findMany({
      where,
      orderBy: [{ date: "asc" }, { startTime: "asc" }],
    });

    return NextResponse.json({
      data: slots.map((s) => ({
        id: s.id,
        date: s.date.toISOString(),
        startTime: s.startTime,
        endTime: s.endTime,
        duration: s.duration,
        isAvailable: s.isAvailable,
      })),
    });
  } catch (error) {
    console.error("[GET /api/slots]", error);
    return NextResponse.json(
      { error: "Internal server error", code: "INTERNAL_ERROR" },
      { status: 500 }
    );
  }
}

// POST /api/slots — bulk create slots
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user: supabaseUser } } = await supabase.auth.getUser();

    if (!supabaseUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await db.user.findUnique({
      where: { supabaseId: supabaseUser.id },
      include: { doctorProfile: true },
    });

    if (!user?.doctorProfile) {
      return NextResponse.json({ error: "Doctor profile required" }, { status: 403 });
    }

    const body = await request.json();
    const parsed = CreateSlotsSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid request", details: parsed.error.format() },
        { status: 400 }
      );
    }

    const { date, slots } = parsed.data;
    const slotDate = new Date(date);

    // Calculate duration for each slot
    const createData = slots.map((slot) => {
      const [startH, startM] = slot.startTime.split(":").map(Number);
      const [endH, endM] = slot.endTime.split(":").map(Number);
      const duration = (endH * 60 + endM) - (startH * 60 + startM);
      
      return {
        doctorId: user.doctorProfile!.id,
        date: slotDate,
        startTime: slot.startTime,
        endTime: slot.endTime,
        duration,
        isAvailable: true,
      };
    });

    const created = await db.doctorSlot.createMany({
      data: createData,
    });

    return NextResponse.json({ data: created }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/slots]", error);
    return NextResponse.json(
      { error: "Internal server error", code: "INTERNAL_ERROR" },
      { status: 500 }
    );
  }
}

// DELETE /api/slots?id=xxx
export async function DELETE(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user: supabaseUser } } = await supabase.auth.getUser();

    if (!supabaseUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "ID required" }, { status: 400 });
    }

    const slot = await db.doctorSlot.findUnique({
      where: { id },
      include: { doctor: { include: { user: true } } },
    });

    if (!slot) {
      return NextResponse.json({ error: "Slot not found" }, { status: 404 });
    }

    if (slot.doctor.user.supabaseId !== supabaseUser.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (!slot.isAvailable) {
       return NextResponse.json({ error: "Cannot delete a booked slot" }, { status: 400 });
    }

    await db.doctorSlot.delete({
      where: { id },
    });

    return NextResponse.json({ message: "Slot deleted" });
  } catch (error) {
    console.error("[DELETE /api/slots]", error);
    return NextResponse.json(
      { error: "Internal server error", code: "INTERNAL_ERROR" },
      { status: 500 }
    );
  }
}

