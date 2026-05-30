import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { db } from "@/lib/db";
import SlotManager from "@/components/doctors/SlotManager";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default async function DoctorSlotsPage() {
  const supabase = await createClient();
  const { data: { user: supabaseUser } } = await supabase.auth.getUser();

  if (!supabaseUser) {
    redirect("/login");
  }

  const user = await db.user.findUnique({
    where: { supabaseId: supabaseUser.id },
    include: { doctorProfile: true },
  });

  if (!user || user.role !== "DOCTOR") {
    redirect("/");
  }

  if (!user.doctorProfile) {
    redirect("/dashboard/doctor/onboarding");
  }

  return (
    <div style={{ padding: "2rem", maxWidth: "1200px", margin: "0 auto" }}>
      {/* Header */}
      <div style={{ marginBottom: "2.5rem" }}>
        <Link 
          href="/dashboard/doctor" 
          style={{ 
            display: "inline-flex", alignItems: "center", gap: "0.5rem", 
            color: "#64748b", textDecoration: "none", fontSize: "0.9rem", 
            marginBottom: "1rem", fontWeight: 600
          }}
        >
          <ArrowLeft size={16} /> Back to Dashboard
        </Link>
        <h1 style={{ fontSize: "2rem", fontWeight: 800, color: "white" }}>
          Manage your <span className="gradient-text">Availability</span>
        </h1>
        <p style={{ color: "#94a3b8", marginTop: "0.25rem" }}>
          Create and manage time slots for patient appointments.
        </p>
      </div>

      <SlotManager />
    </div>
  );
}
