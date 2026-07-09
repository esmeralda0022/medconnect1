import type { Metadata } from "next";
import HeroSearch from "@/components/landing/HeroSearch";
import HowItWorks from "@/components/landing/HowItWorks";
import TrustSignals from "@/components/landing/TrustSignals";
import LandingNav from "@/components/landing/LandingNav";

export const metadata: Metadata = {
  title: "MedConnect — Right Doctor. Right Time. Right Diagnosis.",
};

export default function HomePage() {
  return (
    <main style={{ minHeight: "100vh", overflowX: "hidden", background: "var(--surface)" }}>
      <LandingNav />

      {/* Hero */}
      <section className="gradient-hero" style={{ padding: "6rem 1.5rem 4rem", textAlign: "center", position: "relative" }}>
        <div aria-hidden style={{ position: "absolute", top: "-100px", left: "50%", transform: "translateX(-50%)", width: "600px", height: "600px", borderRadius: "50%", background: "radial-gradient(circle, rgba(41,163,245,0.06) 0%, transparent 70%)", pointerEvents: "none" }} />

        <div style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", padding: "0.4rem 1.1rem", background: "rgba(41,163,245,0.1)", border: "1px solid rgba(41,163,245,0.3)", borderRadius: "999px", color: "#29a3f5", fontSize: "0.8rem", fontWeight: 600, marginBottom: "1.75rem", letterSpacing: "0.04em" }}>
          <span>✨</span> AI-Powered Doctor Discovery
        </div>

        <h1 style={{ fontSize: "clamp(2.2rem,6vw,4rem)", fontWeight: 800, letterSpacing: "-0.04em", lineHeight: 1.1, marginBottom: "1.25rem", color: "var(--text-primary)" }}>
          Right Doctor. <span className="gradient-text">Right Time.</span><br />Right Diagnosis.
        </h1>

        <p style={{ fontSize: "clamp(1rem,2.5vw,1.2rem)", color: "var(--text-secondary)", maxWidth: "560px", margin: "0 auto 2.5rem", lineHeight: 1.7 }}>
          Describe your symptoms in any language. Our multi-model AI matches you with the right specialist and books your appointment — in under 60 seconds.
        </p>

        <HeroSearch />
        <TrustSignals />
      </section>

      <HowItWorks />

      {/* CTA Roles */}
      <section style={{ padding: "4rem 1.5rem", background: "var(--surface-raised)", borderTop: "1px solid var(--border)" }}>
        <div style={{ maxWidth: "900px", margin: "0 auto", textAlign: "center", marginBottom: "2.5rem" }}>
          <h2 style={{ fontSize: "clamp(1.5rem,3.5vw,2rem)", fontWeight: 700, color: "var(--text-primary)", marginBottom: "0.75rem" }}>Who is MedConnect for?</h2>
          <p style={{ color: "var(--text-secondary)" }}>A single platform for patients, doctors, and hospitals.</p>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))", gap: "1.5rem", maxWidth: "900px", margin: "0 auto" }}>
          {[
            { icon: "🧑‍⚕️", role: "Patient", description: "Find the right doctor based on your symptoms, location, and rating.", cta: "Find a Doctor", href: "/register/patient", color: "#29a3f5" },
            { icon: "👨‍⚕️", role: "Doctor", description: "Grow your practice with AI-matched patients and smart slot management.", cta: "Join as Doctor", href: "/register/doctor", color: "#a78bfa" },
            { icon: "🏥", role: "Hospital", description: "Manage your doctors, track analytics, and reduce no-shows.", cta: "Register Hospital", href: "/register/hospital", color: "#34d399" },
          ].map((card) => (
            <div key={card.role} className="card" style={{ padding: "2rem", textAlign: "center" }}>
              <div style={{ fontSize: "2rem", marginBottom: "1rem" }}>{card.icon}</div>
              <h3 style={{ fontSize: "1.15rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: "0.6rem" }}>{card.role}</h3>
              <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", marginBottom: "1.5rem", lineHeight: 1.6 }}>{card.description}</p>
              <a href={card.href} style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", padding: "0.6rem 1.4rem", background: `${card.color}18`, border: `1px solid ${card.color}40`, borderRadius: "999px", color: card.color, fontSize: "0.875rem", fontWeight: 600, textDecoration: "none", transition: "all 0.2s" }}>
                {card.cta} →
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer style={{ padding: "2rem 1.5rem", borderTop: "1px solid var(--border)", textAlign: "center", color: "var(--text-muted)", fontSize: "0.82rem" }}>
        <p>© {new Date().getFullYear()} MedConnect · Built with ❤️ in India</p>
      </footer>
    </main>
  );
}
