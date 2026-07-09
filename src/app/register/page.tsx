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
    desc: "Book appointments, manage your health records & consult doctors",
    perks: ["Free to join", "Book in 60 seconds", "AI symptom checker", "Health Vault"],
  },
  {
    id: "doctor",
    title: "Doctor",
    icon: "👨‍⚕️",
    color: "#a78bfa",
    border: "rgba(167,139,250,0.3)",
    bg: "rgba(167,139,250,0.08)",
    desc: "Grow your practice with smart appointment management & video consults",
    perks: ["Verified badge", "Online scheduling", "Video consultations", "Analytics dashboard"],
  },
  {
    id: "hospital",
    title: "Hospital",
    icon: "🏥",
    color: "#34d399",
    border: "rgba(52,211,153,0.3)",
    bg: "rgba(52,211,153,0.08)",
    desc: "Manage your facility, onboard doctors & streamline patient care",
    perks: ["Multi-doctor management", "Facility profile", "Patient routing", "Priority support"],
  },
];

export default function RegisterLandingPage() {
  return (
    <main style={{
      minHeight: "100vh", display: "flex", alignItems: "center",
      justifyContent: "center", padding: "2rem", backgroundColor: "#0a0f1e",
      background: "radial-gradient(circle at top right, rgba(41,163,245,0.08), transparent), radial-gradient(circle at bottom left, rgba(167,139,250,0.05), transparent)",
    }}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        style={{ width: "100%", maxWidth: "600px", textAlign: "center" }}
      >
        {/* Header */}
        <div style={{ marginBottom: "2.5rem" }}>
          <Link href="/" style={{ textDecoration: "none" }}>
            <span style={{ fontSize: "2.5rem" }}>🩺</span>
          </Link>
          <h1 style={{ fontSize: "1.9rem", fontWeight: 800, color: "white", marginTop: "0.75rem" }}>
            Join MedConnect
          </h1>
          <p style={{ color: "#94a3b8", marginTop: "0.5rem", fontSize: "0.95rem" }}>
            Choose how you want to use MedConnect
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
              <Link href={`/register/${role.id}`} style={{ textDecoration: "none" }}>
                <div
                  style={{
                    padding: "1.25rem 1.5rem",
                    background: role.bg, border: `1px solid ${role.border}`,
                    borderRadius: "1.25rem", cursor: "pointer", transition: "all 0.2s",
                    textAlign: "left",
                  }}
                  onMouseEnter={(e) => { const el = e.currentTarget as HTMLDivElement; el.style.transform = "translateY(-2px)"; el.style.boxShadow = `0 8px 24px ${role.color}20`; }}
                  onMouseLeave={(e) => { const el = e.currentTarget as HTMLDivElement; el.style.transform = ""; el.style.boxShadow = ""; }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "0.75rem" }}>
                    <div style={{ width: "48px", height: "48px", borderRadius: "0.875rem", background: `${role.color}20`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.5rem", flexShrink: 0 }}>
                      {role.icon}
                    </div>
                    <div>
                      <p style={{ color: "white", fontWeight: 700, fontSize: "1rem" }}>{role.title}</p>
                      <p style={{ color: "#64748b", fontSize: "0.8rem" }}>{role.desc}</p>
                    </div>
                    <div style={{ marginLeft: "auto", color: role.color, fontSize: "1.2rem" }}>→</div>
                  </div>
                  <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                    {role.perks.map((perk) => (
                      <span key={perk} style={{ fontSize: "0.72rem", padding: "0.2rem 0.6rem", background: `${role.color}15`, color: role.color, borderRadius: "999px", fontWeight: 600 }}>
                        ✓ {perk}
                      </span>
                    ))}
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>

        <p style={{ marginTop: "2rem", fontSize: "0.85rem", color: "#64748b" }}>
          Already have an account?{" "}
          <Link href="/login" style={{ color: "#29a3f5", textDecoration: "none", fontWeight: 600 }}>
            Sign in
          </Link>
        </p>
      </motion.div>
    </main>
  );
}
