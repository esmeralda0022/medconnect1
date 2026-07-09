"use client";

import { motion } from "framer-motion";
import Link from "next/link";

const ROLES = [
  {
    id: "patient",
    title: "Patient",
    icon: "🧑‍⚕️",
    color: "#29a3f5",
    border: "rgba(41,163,245,0.3)",
    bg: "rgba(41,163,245,0.08)",
    desc: "Book appointments, manage health records & consult doctors",
  },
  {
    id: "doctor",
    title: "Doctor",
    icon: "👨‍⚕️",
    color: "#a78bfa",
    border: "rgba(167,139,250,0.3)",
    bg: "rgba(167,139,250,0.08)",
    desc: "Manage your practice, view appointments & conduct consultations",
  },
  {
    id: "hospital",
    title: "Hospital Admin",
    icon: "🏥",
    color: "#34d399",
    border: "rgba(52,211,153,0.3)",
    bg: "rgba(52,211,153,0.08)",
    desc: "Manage your facility, doctors & hospital operations",
  },
];

export default function LoginLandingPage() {
  return (
    <main style={{
      minHeight: "100vh", display: "flex", alignItems: "center",
      justifyContent: "center", padding: "2rem", backgroundColor: "#0a0f1e",
      background: "radial-gradient(circle at top right, rgba(41,163,245,0.08), transparent), radial-gradient(circle at bottom left, rgba(167,139,250,0.05), transparent)",
    }}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        style={{ width: "100%", maxWidth: "520px", textAlign: "center" }}
      >
        {/* Header */}
        <div style={{ marginBottom: "2.5rem" }}>
          <Link href="/" style={{ textDecoration: "none" }}>
            <span style={{ fontSize: "2.5rem" }}>🩺</span>
            <h1 style={{ fontSize: "1.9rem", fontWeight: 800, color: "white", marginTop: "0.75rem" }}>
              Sign in to MedConnect
            </h1>
          </Link>
          <p style={{ color: "#94a3b8", marginTop: "0.5rem", fontSize: "0.95rem" }}>
            Choose your account type to continue
          </p>
        </div>

        {/* Role Cards */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {ROLES.map((role, i) => (
            <motion.div
              key={role.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.08 }}
            >
              <Link href={`/login/${role.id}`} style={{ textDecoration: "none" }}>
                <div style={{
                  display: "flex", alignItems: "center", gap: "1.25rem",
                  padding: "1.25rem 1.5rem",
                  background: role.bg,
                  border: `1px solid ${role.border}`,
                  borderRadius: "1.25rem",
                  cursor: "pointer", transition: "all 0.2s",
                }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.transform = "translateY(-2px)"; (e.currentTarget as HTMLDivElement).style.boxShadow = `0 8px 24px ${role.color}20`; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.transform = ""; (e.currentTarget as HTMLDivElement).style.boxShadow = ""; }}
                >
                  <div style={{
                    width: "52px", height: "52px", borderRadius: "1rem", flexShrink: 0,
                    background: `${role.color}20`, display: "flex", alignItems: "center",
                    justifyContent: "center", fontSize: "1.6rem",
                  }}>
                    {role.icon}
                  </div>
                  <div style={{ textAlign: "left", flex: 1 }}>
                    <p style={{ color: "white", fontWeight: 700, fontSize: "1rem", marginBottom: "0.2rem" }}>
                      {role.title}
                    </p>
                    <p style={{ color: "#64748b", fontSize: "0.82rem", lineHeight: 1.4 }}>
                      {role.desc}
                    </p>
                  </div>
                  <div style={{ color: role.color, fontSize: "1.2rem" }}>→</div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>

        <p style={{ marginTop: "2rem", fontSize: "0.85rem", color: "#64748b" }}>
          Don&apos;t have an account?{" "}
          <Link href="/register" style={{ color: "#29a3f5", textDecoration: "none", fontWeight: 600 }}>
            Sign up
          </Link>
        </p>
        <p style={{ marginTop: "0.75rem", fontSize: "0.85rem", color: "#64748b" }}>
          <Link href="/" style={{ color: "#475569", textDecoration: "none" }}>
            ← Back to home
          </Link>
        </p>
      </motion.div>
    </main>
  );
}
