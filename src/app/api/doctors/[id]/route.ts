import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const doctor = await db.doctorProfile.findUnique({
      where: { id },
      include: {
        user: { select: { name: true, avatar: true, phone: true, email: true } },
        slots: {
          where: {
            isAvailable: true,
            isBlocked: false,
            date: { gte: new Date() },
          },
          orderBy: [{ date: "asc" }, { startTime: "asc" }],
          take: 30,
        },
        reviews: {
          where: { isVisible: true },
          orderBy: { createdAt: "desc" },
          take: 10,
          include: {
            author: { select: { name: true, avatar: true } },
          },
        },
      },
    });

    if (!doctor) {
      return NextResponse.json(
        { error: "Doctor not found", code: "NOT_FOUND" },
        { status: 404 }
      );
    }

    const profile = {
      id: doctor.id,
      name: doctor.user.name,
      avatar: doctor.user.avatar,
      specializations: JSON.parse(doctor.specializations || "[]"),
      qualifications: JSON.parse(doctor.qualifications || "[]"),
      languages: JSON.parse(doctor.languages || '["English"]'),
      experience: doctor.experience,
      about: doctor.about,
      consultationFee: doctor.consultationFee,
      videoConsultFee: doctor.videoConsultFee,
      city: doctor.city,
      state: doctor.state,
      rating: doctor.rating,
      totalReviews: doctor.totalReviews,
      totalAppointments: doctor.totalAppointments,
      isVerified: doctor.isVerified,
      slots: doctor.slots.map((s) => ({
        id: s.id,
        date: s.date.toISOString(),
        startTime: s.startTime,
        endTime: s.endTime,
        duration: s.duration,
      })),
      reviews: doctor.reviews.map((r) => ({
        id: r.id,
        rating: r.rating,
        comment: r.comment,
        authorName: r.author.name,
        createdAt: r.createdAt.toISOString(),
      })),
    };

    return NextResponse.json({ data: profile });
  } catch (error) {
    console.error("[GET /api/doctors/[id]]", error);
    return NextResponse.json(
      { error: "Internal server error", code: "INTERNAL_ERROR" },
      { status: 500 }
    );
  }
}
