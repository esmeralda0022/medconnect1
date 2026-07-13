import type { Metadata } from "next";
import Link from "next/link";
import DoctorSearch from "@/components/doctors/DoctorSearch";
import AIBanner from "@/components/doctors/AIBanner";

export const metadata: Metadata = {
  title: "Find a Doctor — MedConnect",
  description:
    "Search verified doctors by specialization, city, and rating. Book appointments instantly.",
};

interface SearchParams {
  q?: string;
  specialization?: string;
  city?: string;
}

export default async function DoctorsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;

  return (
    <div style={{ minHeight: "100vh", background: "var(--color-surface)" }}>
      {/* Header */}
      <div
        style={{
          background: "rgba(17,24,39,0.8)",
          borderBottom: "1px solid rgba(255,255,255,0.06)",
          padding: "1rem 2rem",
          display: "flex",
          alignItems: "center",
          gap: "1rem",
        }}
      >
        <Link
          href="/"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.4rem",
            fontSize: "1.1rem",
            fontWeight: 800,
            textDecoration: "none",
            background: "linear-gradient(135deg, #29a3f5, #a78bfa)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
          }}
        >
          🩺 MedConnect
        </Link>
        <span style={{ color: "#475569", fontSize: "0.85rem" }}>/ Find Doctors</span>
      </div>

      {/* Page Content */}
      <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "2rem 1.5rem" }}>
        <div style={{ marginBottom: "2rem" }}>
          <h1
            style={{
              fontSize: "clamp(1.5rem, 3vw, 2rem)",
              fontWeight: 700,
              color: "#f0f6ff",
              marginBottom: "0.4rem",
            }}
          >
            {params.specialization
              ? `${params.specialization} Doctors`
              : "Find the Right Doctor"}
          </h1>
          <p style={{ color: "#64748b", fontSize: "0.9rem" }}>
            {params.q
              ? `Results for "${params.q}"`
              : "Search by name, specialization, or city"}
          </p>
        </div>

        {/* AI Symptom Checker Banner */}
        <AIBanner />

        <DoctorSearch
          initialSearch={params.q}
          initialSpecialization={params.specialization}
          initialCity={params.city}
        />
      </div>
    </div>
  );
}
