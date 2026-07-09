import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getAuthUserFromRequest } from "@/lib/auth";

const ReviewSchema = z.object({ appointmentId: z.string(), rating: z.number().min(1).max(5), comment: z.string().optional() });

export async function POST(request: NextRequest) {
  try {
    const authUser = getAuthUserFromRequest(request);
    if (!authUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const parsed = ReviewSchema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Invalid data" }, { status: 400 });

    const { appointmentId, rating, comment } = parsed.data;

    const appointment = await db.appointment.findUnique({ where: { id: appointmentId }, include: { review: true } });
    if (!appointment) return NextResponse.json({ error: "Not found" }, { status: 404 });
    if (appointment.patientId !== authUser.userId) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    if (appointment.status !== "COMPLETED") return NextResponse.json({ error: "Only completed appointments can be reviewed" }, { status: 400 });
    if (appointment.review) return NextResponse.json({ error: "Already reviewed" }, { status: 409 });

    const result = await db.$transaction(async (tx: any) => {
      const review = await tx.review.create({ data: { appointmentId, doctorId: appointment.doctorId, authorId: appointment.patientId, rating, comment } });
      const doctor = await tx.doctorProfile.findUnique({ where: { id: appointment.doctorId }, select: { rating: true, totalReviews: true } });
      if (doctor) {
        const newTotal = doctor.totalReviews + 1;
        await tx.doctorProfile.update({ where: { id: appointment.doctorId }, data: { rating: (doctor.rating * doctor.totalReviews + rating) / newTotal, totalReviews: newTotal } });
      }
      return review;
    });

    return NextResponse.json({ data: result }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/reviews/submit]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
