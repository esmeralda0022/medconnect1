"use client";

import { motion } from "framer-motion";
import OnboardingForm from "@/components/doctors/OnboardingForm";
import { useRouter } from "next/navigation";

export default function DoctorOnboardingPage() {
  const router = useRouter();

  const handleSuccess = () => {
    router.push("/dashboard/doctor");
    router.refresh();
  };

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "3rem 1.5rem",
        backgroundColor: "#0a0f1e",
        background: "radial-gradient(circle at top right, rgba(167,139,250,0.06), transparent)",
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        style={{
          width: "100%",
          maxWidth: "640px",
          textAlign: "center",
          marginBottom: "3rem",
        }}
      >
        <h1
          style={{
            fontSize: "clamp(2rem, 5vw, 2.75rem)",
            fontWeight: 800,
            letterSpacing: "-0.04em",
            marginBottom: "1rem",
            color: "white",
          }}
        >
          Complete your <span className="gradient-text">Professional Profile</span>
        </h1>
        <p style={{ color: "#94a3b8", fontSize: "1.1rem", maxWidth: "500px", margin: "0 auto" }}>
          Join the network of elite specialists. Your profile data powers our AI search algorithm.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        style={{
          width: "100%",
          maxWidth: "600px",
          padding: "2.5rem",
          background: "rgba(17, 24, 39, 0.4)",
          backdropFilter: "blur(20px)",
          border: "1px solid rgba(255,255,255,0.06)",
          borderRadius: "1.5rem",
        }}
      >
        <OnboardingForm onSuccess={handleSuccess} />
      </motion.div>

      <p style={{ marginTop: "3rem", color: "#475569", fontSize: "0.85rem" }}>
        Step 1 of 2: Professional Verification
      </p>
    </main>
  );
}
