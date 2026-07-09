"use client";

import { motion } from "framer-motion";
import { useRouter, useParams } from "next/navigation";
import { notFound } from "next/navigation";
import Link from "next/link";
import AuthForm from "@/components/auth/AuthForm";
import GoogleAuth from "@/components/auth/GoogleAuth";

const ROLE_CONFIG: Record<string, {
  role: "PATIENT" | "DOCTOR" | "HOSPITAL";
  title: string;
  subtitle: string;
  icon: string;
  color: string;
  border: string;
  dashboard: string;
  steps: string[];
}> = {
  patient: {
    role: "PATIENT",
    title: "Create Patient Account",
    subtitle: "Start your healthcare journey with MedConnect",
    icon: "🧑‍⚕️",
    color: "#29a3f5",
    border: "rgba(41,163,245,0.2)",
    dashboard: "/dashboard/patient",
    steps: ["Create account", "Complete your health profile", "Book your first appointment"],
  },
  doctor: {
    role: "DOCTOR",
    title: "Register as Doctor",
    subtitle: "Join thousands of doctors on MedConnect",
    icon: "👨‍⚕️",
    color: "#a78bfa",
    border: "rgba(167,139,250,0.2)",
    dashboard: "/dashboard/doctor",
    steps: ["Create account", "Complete doctor onboarding", "Set your availability"],
  },
  hospital: {
    role: "HOSPITAL",
    title: "Register Hospital",
    subtitle: "Bring your facility to MedConnect",
    icon: "🏥",
    color: "#34d399",
    border: "rgba(52,211,153,0.2)",
    dashboard: "/dashboard/hospital",
    steps: ["Create account", "Set up hospital profile", "Add your doctors"],
  },
};

export default function RoleRegisterPage() {
  const router = useRouter();
  const params = useParams();
  const roleSlug = (params.role as string)?.toLowerCase();
  const config = ROLE_CONFIG[roleSlug];

  if (!config) return notFound();

  const handleSuccess = (actualRole: string) => {
    const roleRedirects: Record<string, string> = {
      PATIENT: "/dashboard/patient",
      DOCTOR: "/dashboard/doctor",
      HOSPITAL: "/dashboard/hospital",
    };
    router.push(roleRedirects[actualRole] ?? config.dashboard);
    router.refresh();
  };

  return (
    <main style={{
      minHeight: "100vh", display: "flex", alignItems: "center",
      justifyContent: "center", padding: "2rem", backgroundColor: "#0a0f1e",
      background: `radial-gradient(circle at top right, ${config.color}10, transparent), radial-gradient(circle at bottom left, rgba(167,139,250,0.04), transparent)`,
    }}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        style={{ width: "100%", maxWidth: "480px", display: "flex", flexDirection: "column", gap: "1.5rem" }}
      >
        {/* Steps indicator */}
        <div style={{
          padding: "1.25rem 1.5rem",
          background: "rgba(17,24,39,0.6)",
          border: `1px solid ${config.border}`,
          borderRadius: "1.25rem",
        }}>
          <p style={{ color: "#64748b", fontSize: "0.75rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "0.75rem" }}>
            Getting started
          </p>
          <div style={{ display: "flex", gap: "0", alignItems: "center" }}>
            {config.steps.map((step, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", flex: 1 }}>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.3rem" }}>
                  <div style={{
                    width: "28px", height: "28px", borderRadius: "50%",
                    background: i === 0 ? config.color : "rgba(255,255,255,0.08)",
                    border: `2px solid ${i === 0 ? config.color : "rgba(255,255,255,0.1)"}`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    color: i === 0 ? "white" : "#475569", fontSize: "0.75rem", fontWeight: 700,
                  }}>
                    {i + 1}
                  </div>
                  <span style={{ fontSize: "0.65rem", color: i === 0 ? config.color : "#475569", textAlign: "center", lineHeight: 1.3, maxWidth: "70px" }}>
                    {step}
                  </span>
                </div>
                {i < config.steps.length - 1 && (
                  <div style={{ flex: 1, height: "2px", background: "rgba(255,255,255,0.07)", margin: "0 0.25rem", marginBottom: "1.2rem" }} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Form Card */}
        <div style={{
          padding: "2.5rem",
          background: "rgba(17,24,39,0.85)",
          backdropFilter: "blur(20px)",
          border: `1px solid ${config.border}`,
          borderRadius: "1.5rem",
          boxShadow: `0 25px 50px -12px rgba(0,0,0,0.6)`,
        }}>
          <Link href="/register" style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", color: "#64748b", textDecoration: "none", fontSize: "0.82rem", marginBottom: "1.5rem" }}>
            ← Back
          </Link>

          <div style={{ textAlign: "center", marginBottom: "2rem" }}>
            <div style={{ fontSize: "2.5rem", marginBottom: "0.75rem" }}>{config.icon}</div>
            <h1 style={{ fontSize: "1.5rem", fontWeight: 800, color: "white" }}>{config.title}</h1>
            <p style={{ color: "#94a3b8", fontSize: "0.85rem", marginTop: "0.4rem" }}>{config.subtitle}</p>
          </div>

          <AuthForm role={config.role} mode="register" onSuccess={handleSuccess} />

          <div style={{ display: "flex", alignItems: "center", gap: "1rem", margin: "1.25rem 0", color: "#374151", fontSize: "0.8rem" }}>
            <div style={{ flex: 1, height: "1px", background: "rgba(255,255,255,0.07)" }} />
            <span>OR</span>
            <div style={{ flex: 1, height: "1px", background: "rgba(255,255,255,0.07)" }} />
          </div>

          <GoogleAuth role={config.role} mode="register" />

          <p style={{ marginTop: "1.75rem", fontSize: "0.83rem", color: "#64748b", textAlign: "center" }}>
            Already have an account?{" "}
            <Link href={`/login/${roleSlug}`} style={{ color: config.color, textDecoration: "none", fontWeight: 600 }}>
              Sign in
            </Link>
          </p>
        </div>
      </motion.div>
    </main>
  );
}
