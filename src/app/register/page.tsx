"use client";

import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import PhoneAuthForm from "@/components/auth/PhoneAuthForm";
import SocialAuth from "@/components/auth/SocialAuth";
import { useRouter, useSearchParams } from "next/navigation";

const ROLES = [
  { id: "PATIENT", title: "Patient", icon: "🧑‍⚕️", color: "#29a3f5" },
  { id: "DOCTOR", title: "Doctor", icon: "👨‍⚕️", color: "#a78bfa" },
  { id: "HOSPITAL", title: "Hospital", icon: "🏥", color: "#34d399" },
];

export default function RegisterPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialRole = searchParams.get("role")?.toUpperCase() || "PATIENT";
  const [selectedRole, setSelectedRole] = useState(initialRole);

  useEffect(() => {
    setSelectedRole(initialRole);
  }, [initialRole]);

  const handleSuccess = () => {
    const dashboard = selectedRole.toLowerCase();
    router.push(`/dashboard/${dashboard}`);
    router.refresh();
  };

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "2rem",
        backgroundColor: "#0a0f1e",
        background: "radial-gradient(circle at top right, rgba(41,163,245,0.08), transparent), radial-gradient(circle at bottom left, rgba(167,139,250,0.05), transparent)",
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        style={{
          width: "100%",
          maxWidth: "480px",
          padding: "3rem",
          background: "rgba(17, 24, 39, 0.8)",
          backdropFilter: "blur(24px)",
          border: "1px solid rgba(255,255,255,0.08)",
          borderRadius: "2rem",
          boxShadow: "0 25px 50px -12px rgba(0,0,0,0.5)",
          textAlign: "center",
        }}
      >
        <div style={{ marginBottom: "2.5rem" }}>
          <h1 style={{ fontSize: "2rem", fontWeight: 800, color: "white", letterSpacing: "-0.03em" }}>
            Join MedConnect
          </h1>
          <p style={{ color: "#94a3b8", marginTop: "0.5rem" }}>
            Experience the future of healthcare
          </p>
        </div>

        {/* Role Selection */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr 1fr",
            gap: "0.75rem",
            marginBottom: "2rem",
          }}
        >
          {ROLES.map((role) => (
            <button
              key={role.id}
              onClick={() => setSelectedRole(role.id)}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "0.5rem",
                padding: "0.75rem",
                background:
                  selectedRole === role.id ? `${role.color}18` : "rgba(255,255,255,0.04)",
                border:
                  selectedRole === role.id
                    ? `1px solid ${role.color}80`
                    : "1px solid rgba(255,255,255,0.06)",
                borderRadius: "1rem",
                color: selectedRole === role.id ? "white" : "#64748b",
                cursor: "pointer",
                transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
              }}
            >
              <span style={{ fontSize: "1.5rem" }}>{role.icon}</span>
              <span style={{ fontSize: "0.75rem", fontWeight: 700 }}>{role.title}</span>
            </button>
          ))}
        </div>

        <PhoneAuthForm role={selectedRole} onSuccess={handleSuccess} />

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "1rem",
            margin: "1.5rem 0",
            color: "#475569",
            fontSize: "0.8rem",
          }}
        >
          <div style={{ flex: 1, height: "1px", background: "rgba(255,255,255,0.06)" }} />
          <span>OR</span>
          <div style={{ flex: 1, height: "1px", background: "rgba(255,255,255,0.06)" }} />
        </div>

        <SocialAuth />

        <p style={{ marginTop: "2rem", fontSize: "0.85rem", color: "#64748b" }}>
          Already have an account?{" "}
          <a
            href="/login"
            style={{ color: "#29a3f5", textDecoration: "none", fontWeight: 600 }}
          >
            Log in
          </a>
        </p>
      </motion.div>
    </main>
  );
}
