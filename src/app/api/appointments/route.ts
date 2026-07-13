/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars */
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthUserFromRequest } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    return NextResponse.json(
      {
        error:
          "Direct appointment creation has been replaced by the Razorpay checkout flow. Use /api/payments/create-order followed by /api/booking.",
      },
      { status: 410 }
    );
  } catch (error) {
    console.error("[POST /api/appointments]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const phone = searchParams.get("phone");
    const status = searchParams.get("status");
    let userId: string | undefined;

    if (phone) {
      const user = await db.user.findFirst({ where: { phone } });
      if (user) userId = user.id;
    } else {
      const authUser = getAuthUserFromRequest(request);
      if (authUser) userId = authUser.userId;
    }

    if (!userId) return NextResponse.json({ data: [] });

    const appointments = await db.appointment.findMany({
      where: { patientId: userId, ...(status && { status: status as any }) },
      include: { doctor: { include: { user: { select: { name: true, avatar: true } } } }, slot: true },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      data: appointments.map((a) => ({
        id: a.id, status: a.status, type: a.type, urgency: a.urgency,
        doctorName: a.doctor.user.name, doctorAvatar: a.doctor.user.avatar,
        specializations: a.doctor.specializations as string[],
        date: a.slot.date.toISOString(), time: a.slot.startTime,
        fee: a.fee, isPaid: a.isPaid, symptoms: a.symptoms, createdAt: a.createdAt.toISOString(),
      })),
    });
  } catch (error) {
    console.error("[GET /api/appointments]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
