import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { createClient } from "@/lib/supabase/server";

const ReviewSchema = z.object({
  appointmentId: z.string(),
  rating: z.number().min(1).max(5),
  comment: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user: supabaseUser } } = await supabase.auth.getUser();

    if (!supabaseUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = ReviewSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid review data" }, { status: 400 });
    }

    const { appointmentId, rating, comment } = parsed.data;

    // 1. Verify appointment exists, is completed, and belongs to the patient
    const appointment = await (db as any).appointment.findUnique({
      where: { id: appointmentId },
      include: { 
        patient: true,
        review: true
      }
    });

    if (!appointment) {
      return NextResponse.json({ error: "Appointment not found" }, { status: 404 });
    }

    if (appointment.patient.supabaseId !== supabaseUser.id) {
      return NextResponse.json({ error: "Unauthorized access to this appointment" }, { status: 403 });
    }

    if (!appointment.isCompleted && (appointment.status as string) !== "COMPLETED") {
       return NextResponse.json({ error: "Only completed appointments can be reviewed" }, { status: 400 });
    }

    if (appointment.review) {
      return NextResponse.json({ error: "Already reviewed" }, { status: 409 });
    }

    // 2. Atomic Transaction: Create Review + Update Doctor Metrics
    const result = await db.$transaction(async (tx: any) => {
      const review = await tx.review.create({
        data: {
          appointmentId: appointment.id,
          doctorId: appointment.doctorId,
          authorId: appointment.patientId,
          rating,
          comment,
        }
      });

      // Update doctor's overall rating
      const doctor = await tx.doctorProfile.findUnique({
        where: { id: appointment.doctorId },
        select: { rating: true, totalReviews: true }
      });

      if (doctor) {
        const newTotalReviews = doctor.totalReviews + 1;
        const newRating = (doctor.rating * doctor.totalReviews + rating) / newTotalReviews;

        await tx.doctorProfile.update({
          where: { id: appointment.doctorId },
          data: {
            rating: newRating,
            totalReviews: newTotalReviews
          }
        });
      }

      return review;
    });

    return NextResponse.json({ data: result }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/reviews/submit]", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
