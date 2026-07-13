import { NextRequest, NextResponse } from "next/server";
import Razorpay from "razorpay";
import { z } from "zod";
import { db } from "@/lib/db";
import { getAuthUserFromRequest } from "@/lib/auth";

const CreateOrderSchema = z.object({
  doctorId: z.string().min(1),
  slotId: z.string().min(1),
  type: z.enum(["IN_PERSON", "VIDEO", "PHONE"]).default("IN_PERSON"),
});

export async function POST(request: NextRequest) {
  try {
    const authUser = getAuthUserFromRequest(request);
    if (!authUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (authUser.role !== "PATIENT") {
      return NextResponse.json({ error: "Only patients can initiate payments" }, { status: 403 });
    }

    const parsed = CreateOrderSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid payment request" }, { status: 400 });
    }

    const { doctorId, slotId, type } = parsed.data;
    const [doctor, slot] = await Promise.all([
      db.doctorProfile.findUnique({
        where: { id: doctorId },
        include: { user: { select: { name: true } } },
      }),
      db.doctorSlot.findUnique({ where: { id: slotId } }),
    ]);

    if (!doctor) return NextResponse.json({ error: "Doctor not found" }, { status: 404 });
    if (!slot) return NextResponse.json({ error: "Slot not found" }, { status: 404 });
    if (slot.doctorId !== doctorId) {
      return NextResponse.json({ error: "Slot does not belong to this doctor" }, { status: 400 });
    }
    if (!slot.isAvailable || slot.isBlocked) {
      return NextResponse.json({ error: "This slot is no longer available" }, { status: 409 });
    }

    const razorpayKeyId = process.env.RAZORPAY_KEY_ID;
    const razorpayKeySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!razorpayKeyId || !razorpayKeySecret) {
      return NextResponse.json(
        { error: "Razorpay test keys are not configured on the server" },
        { status: 500 }
      );
    }

    const razorpay = new Razorpay({
      key_id: razorpayKeyId,
      key_secret: razorpayKeySecret,
    });

    const fee =
      type === "VIDEO" && doctor.videoConsultFee
        ? doctor.videoConsultFee
        : doctor.consultationFee;

    const order = await razorpay.orders.create({
      amount: Math.round(fee * 100),
      currency: "INR",
      receipt: `r_${Date.now()}_${slotId.slice(-8)}`,
      notes: {
        doctorId,
        slotId,
        patientId: authUser.userId,
        appointmentType: type,
      },
    });

    return NextResponse.json({
      data: {
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        key: razorpayKeyId,
        doctorName: doctor.user.name,
        fee,
      },
    });
  } catch (error) {
    console.error("[POST /api/payments/create-order]", error);
    return NextResponse.json({ error: "Payment initiation failed" }, { status: 500 });
  }
}
