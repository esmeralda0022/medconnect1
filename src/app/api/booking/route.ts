import { NextRequest, NextResponse } from "next/server";
import { createHmac } from "crypto";
import { z } from "zod";
import { db } from "@/lib/db";
import { getAuthUserFromRequest } from "@/lib/auth";

const BookingSchema = z.object({
  slotId: z.string(), doctorId: z.string(),
  type: z.enum(["IN_PERSON", "VIDEO", "PHONE"]).default("IN_PERSON"),
  symptoms: z.string().optional(),
  paymentId: z.string().min(1),
  orderId: z.string().min(1),
  signature: z.string().min(1),
});

export async function POST(request: NextRequest) {
  try {
    const authUser = getAuthUserFromRequest(request);
    if (!authUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (authUser.role !== "PATIENT") return NextResponse.json({ error: "Only patients can book" }, { status: 403 });

    const parsed = BookingSchema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 });

    const { slotId, doctorId, type, symptoms, paymentId, orderId, signature } = parsed.data;

    const razorpayKeySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!razorpayKeySecret) {
      return NextResponse.json({ error: "Razorpay test keys are not configured on the server" }, { status: 500 });
    }

    const expectedSignature = createHmac("sha256", razorpayKeySecret)
      .update(`${orderId}|${paymentId}`)
      .digest("hex");

    if (expectedSignature !== signature) {
      return NextResponse.json({ error: "Payment verification failed" }, { status: 400 });
    }

    const result = await db.$transaction(async (tx) => {
      const slot = await tx.doctorSlot.findUnique({ where: { id: slotId } });
      if (!slot) throw new Error("Slot not found");
      if (!slot.isAvailable) throw new Error("Slot is already booked");
      if (slot.doctorId !== doctorId) throw new Error("Slot does not belong to this doctor");

      const doctor = await tx.doctorProfile.findUnique({ 
        where: { id: doctorId },
        include: { user: true }
      });
      if (!doctor) throw new Error("Doctor not found");

      const fee =
        type === "VIDEO" && doctor.videoConsultFee
          ? doctor.videoConsultFee
          : doctor.consultationFee;

      const appointment = await tx.appointment.create({
        data: {
          patientId: authUser.userId,
          doctorId,
          slotId,
          status: "CONFIRMED",
          type: type as any,
          symptoms,
          fee,
          paymentId,
          paymentStatus: "PAID",
          isPaid: true,
        },
      });
      await tx.doctorSlot.update({ where: { id: slotId }, data: { isAvailable: false } });
      await tx.auditLog.create({
        data: {
          userId: authUser.userId,
          appointmentId: appointment.id,
          action: "PAYMENT_CONFIRMED",
          payload: {
            orderId,
            paymentId,
            amount: fee,
            currency: "INR",
            gateway: "razorpay",
            mode: "test",
          },
        },
      });
      
      return { appointment, doctor, slot };
    });

    // Send asynchronous email and whatsapp notifications (doesn't block response)
    import("@/lib/notifications").then(async ({ sendAppointmentConfirmation, sendDoctorBookingNotification }) => {
      const patientUser = await db.user.findUnique({ where: { id: authUser.userId } });
      
      const details = {
        id: result.appointment.id,
        patientName: authUser.name,
        patientEmail: authUser.email,
        patientPhone: patientUser?.phone || undefined,
        doctorName: result.doctor.user.name,
        doctorEmail: result.doctor.user.email || undefined,
        doctorPhone: result.doctor.user.phone || undefined,
        date: result.slot.date.toISOString().split("T")[0],
        time: `${result.slot.startTime} - ${result.slot.endTime}`,
        type: type,
        symptoms: symptoms,
      };

      // Notify Patient
      sendAppointmentConfirmation(details).catch(err => console.error("Error sending patient confirmation:", err));
      
      // Notify Doctor
      sendDoctorBookingNotification(details).catch(err => console.error("Error sending doctor notification:", err));
    });

    return NextResponse.json({ data: result.appointment }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/booking]", error);
    return NextResponse.json({ error: error instanceof Error ? error.message : "Booking failed" }, { status: 400 });
  }
}
