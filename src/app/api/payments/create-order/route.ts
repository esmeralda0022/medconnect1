import { NextRequest, NextResponse } from "next/server";
import Razorpay from "razorpay";
import { db } from "@/lib/db";
import { createClient } from "@/lib/supabase/server";

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || "rzp_test_mock",
  key_secret: process.env.RAZORPAY_KEY_SECRET || "mock_secret",
});

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user: supabaseUser } } = await supabase.auth.getUser();

    if (!supabaseUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { doctorId, slotId, type } = await request.json();

    // 1. Fetch doctor's fee
    const doctor = await db.doctorProfile.findUnique({
      where: { id: doctorId },
    });

    if (!doctor) {
      return NextResponse.json({ error: "Doctor not found" }, { status: 404 });
    }

    const amount = type === "VIDEO" && doctor.videoConsultFee 
      ? doctor.videoConsultFee 
      : doctor.consultationFee;

    // 2. Create Razorpay order
    const options = {
      amount: amount * 100, // Amount in paise (INR sub-unit)
      currency: "INR",
      receipt: `receipt_${slotId}`,
      notes: {
        doctorId,
        slotId,
        patientId: supabaseUser.id,
      },
    };

    const order = await razorpay.orders.create(options);

    return NextResponse.json({ 
      data: {
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        key: process.env.RAZORPAY_KEY_ID || "rzp_test_mock",
      } 
    }, { status: 200 });

  } catch (error) {
    console.error("[POST /api/payments/create-order]", error);
    return NextResponse.json(
      { error: "Payment initiation failed", code: "PAYMENT_ERROR" },
      { status: 500 }
    );
  }
}
