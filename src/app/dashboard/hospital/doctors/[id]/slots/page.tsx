import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { verifyToken } from "@/lib/auth";
import { db } from "@/lib/db";
import SlotManager from "@/components/doctors/SlotManager";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default async function HospitalDoctorSlotsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const cookieStore = await cookies();
  const token = cookieStore.get("mc_token")?.value;
  const authUser = token ? verifyToken(token) : null;

  if (!authUser || authUser.role !== "HOSPITAL") redirect("/login/hospital");

  const hospital = await db.hospitalProfile.findUnique({
    where: { userId: authUser.userId },
  });

  if (!hospital) redirect("/dashboard/hospital/profile");

  const doctor = await db.doctorProfile.findUnique({
    where: { id },
    include: { user: true }
  });

  if (!doctor || doctor.hospitalId !== hospital.id) {
    redirect("/dashboard/hospital/doctors");
  }

  return (
    <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
      <div style={{ marginBottom: "2rem" }}>
        <Link 
          href="/dashboard/hospital/doctors"
          style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", color: "#94a3b8", textDecoration: "none", marginBottom: "1rem" }}
        >
          <ArrowLeft size={16} /> Back to Doctors
        </Link>
        <h1 style={{ fontSize: "1.75rem", fontWeight: 700, color: "white" }}>
          Manage Slots: Dr. {doctor.user.name}
        </h1>
        <p style={{ color: "#94a3b8", marginTop: "0.5rem" }}>
          Upload an Excel roster or manually manage availability for this doctor.
        </p>
      </div>

      <SlotManager doctorId={doctor.id} />
    </div>
  );
}
