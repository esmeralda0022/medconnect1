import type { Metadata } from "next";
import { notFound } from "next/navigation";
import DoctorProfile from "@/components/doctors/DoctorProfile";

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/api/doctors/${id}`, {
      cache: "no-store",
    });
    const json = await res.json();
    if (json.data) {
      return {
        title: `Dr. ${json.data.name} — MedConnect`,
        description: `Book an appointment with ${json.data.name}, ${json.data.specializations[0]}. ₹${json.data.consultationFee} consultation fee.`,
      };
    }
  } catch {}
  return { title: "Doctor Profile — MedConnect" };
}

export default async function DoctorPage({ params }: Props) {
  const { id } = await params;

  const res = await fetch(
    `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/api/doctors/${id}`,
    { cache: "no-store" }
  );

  if (!res.ok) notFound();

  const { data: doctor } = await res.json();
  if (!doctor) notFound();

  return <DoctorProfile doctor={doctor} />;
}
