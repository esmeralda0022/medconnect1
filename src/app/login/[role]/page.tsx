"use client";

import { motion } from "framer-motion";
import { useRouter, useParams, useSearchParams } from "next/navigation";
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
  bg: string;
  dashboard: string;
}> = {
  patient: {
    role: "PATIENT",
    title: "Patient Login",
    subtitle: "Access your health dashboard, appointments & medical records",
    icon: "🧑‍⚕️",
    color: "#29a3f5",
    border: "rgba(41,163,245,0.2)",
    bg: "rgba(41,163,245,0.06)",
    dashboard: "/dashboard/patient",
  },
  doctor: {
    role: "DOCTOR",
    title: "Doctor Login",
    subtitle: "Manage your practice, appointments & patient consultations",
    icon: "👨‍⚕️",
    color: "#a78bfa",
    border: "rgba(167,139,250,0.2)",
    bg: "rgba(167,139,250,0.06)",
    dashboard: "/dashboard/doctor",
  },
  hospital: {
    role: "HOSPITAL",
    title: "Hospital Admin Login",
    subtitle: "Manage your facility, staff & operations",
    icon: "🏥",
    color: "#34d399",
    border: "rgba(52,211,153,0.2)",
    bg: "rgba(52,211,153,0.06)",
    dashboard: "/dashboard/hospital",
  },
};

export default function RoleLoginPage() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const roleSlug = (params.role as string)?.toLowerCase();
  const config = ROLE_CONFIG[roleSlug];
  const errorParam = searchParams.get("error");

  if (!config) return notFound();

  const errorMessages: Record<string, string> = {
    account_exists: `This email is already registered with a different role. Please use the correct login page.`,
    auth_failed: "Authentication failed. Please try again.",
    forbidden: "You don't have access to that page.",
  };

  const handleSuccess = (actualRole: string) => {
    const roleRedirects: Record<string, string> = {
      PATIENT: "/dashboard/patient",
      DOCTOR: "/dashboard/doctor",
      HOSPITAL: "/dashboard/hospital",
      ADMIN: "/dashboard/admin",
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
        transition={{ duration: 0.4 }}
        style={{
          width: "100%", maxWidth: "440px",
          padding: "2.5rem",
          background: "rgba(17,24,39,0.85)",
          backdropFilter: "blur(20px)",
          border: `1px solid ${config.border}`,
          borderRadius: "1.5rem",
          boxShadow: `0 25px 50px -12px rgba(0,0,0,0.6), 0 0 0 1px ${config.color}10`,
        }}
      >
        {/* Back */}
        <Link href="/login" style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", color: "#64748b", textDecoration: "none", fontSize: "0.82rem", marginBottom: "1.5rem" }}>
          ← All login options
        </Link>

        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <div style={{ fontSize: "2.5rem", marginBottom: "0.75rem" }}>{config.icon}</div>
          <h1 style={{ fontSize: "1.6rem", fontWeight: 800, color: "white" }}>{config.title}</h1>
          <p style={{ color: "#94a3b8", fontSize: "0.85rem", marginTop: "0.4rem", lineHeight: 1.5 }}>
            {config.subtitle}
          </p>
        </div>

        <AuthForm role={config.role} mode="login" onSuccess={handleSuccess} />

        {/* Error from redirect */}
        {errorParam && errorMessages[errorParam] && (
          <div style={{ marginTop: "1rem", padding: "0.75rem 1rem", background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.25)", borderRadius: "0.75rem", color: "#f87171", fontSize: "0.83rem", textAlign: "center" }}>
            {errorMessages[errorParam]}
          </div>
        )}

        {/* Divider */}
        <div style={{ display: "flex", alignItems: "center", gap: "1rem", margin: "1.25rem 0", color: "#374151", fontSize: "0.8rem" }}>
          <div style={{ flex: 1, height: "1px", background: "rgba(255,255,255,0.07)" }} />
          <span>OR</span>
          <div style={{ flex: 1, height: "1px", background: "rgba(255,255,255,0.07)" }} />
        </div>

        <GoogleAuth role={config.role} mode="login" />

        {/* Footer */}
        <p style={{ marginTop: "1.75rem", fontSize: "0.83rem", color: "#64748b", textAlign: "center" }}>
          Don&apos;t have an account?{" "}
          <Link href={`/register/${roleSlug}`} style={{ color: config.color, textDecoration: "none", fontWeight: 600 }}>
            Sign up as {config.role.charAt(0) + config.role.slice(1).toLowerCase()}
          </Link>
        </p>
      </motion.div>
    </main>
  );
}
