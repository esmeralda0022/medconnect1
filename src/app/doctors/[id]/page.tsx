import type { Metadata } from "next";
import { notFound } from "next/navigation";
import DoctorProfile from "@/components/doctors/DoctorProfile";
import { db } from "@/lib/db";

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  try {
    const doctor = await db.doctorProfile.findUnique({
      where: { id },
      include: { user: { select: { name: true } } }
    });
    
    if (doctor) {
      const specializations = doctor.specializations as string[];
      return {
        title: `Dr. ${doctor.user.name} — MedConnect`,
        description: `Book an appointment with ${doctor.user.name}, ${specializations?.[0] || 'Doctor'}. ₹${doctor.consultationFee} consultation fee.`,
      };
    }
  } catch {}
  return { title: "Doctor Profile — MedConnect" };
}

export default async function DoctorPage({ params }: Props) {
  const { id } = await params;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const doctor = await db.doctorProfile.findUnique({
    where: { id },
    include: {
      user: { select: { name: true, avatar: true, phone: true, email: true } },
      slots: {
        where: { isAvailable: true, isBlocked: false, date: { gte: today } },
        orderBy: [{ date: "asc" }, { startTime: "asc" }],
        take: 30,
      },
      reviews: {
        where: { isVisible: true },
        orderBy: { createdAt: "desc" },
        take: 10,
        include: { author: { select: { name: true, avatar: true } } },
      },
    },
  });

  if (!doctor) notFound();

  const formattedDoctor = {
    id: doctor.id,
    name: doctor.user.name,
    avatar: doctor.user.avatar ?? undefined,
    specializations: doctor.specializations as string[],
    qualifications: doctor.qualifications as string[],
    languages: doctor.languages as string[],
    experience: doctor.experience,
    about: doctor.about ?? undefined,
    consultationFee: doctor.consultationFee,
    videoConsultFee: doctor.videoConsultFee ?? undefined,
    city: doctor.city ?? undefined,
    state: doctor.state ?? undefined,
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
      comment: r.comment ?? undefined,
      authorName: r.author.name,
      createdAt: r.createdAt.toISOString(),
    })),
  };

  return <DoctorProfile doctor={formattedDoctor} />;
}
