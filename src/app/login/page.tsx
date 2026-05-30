"use client";

import { motion } from "framer-motion";
import PhoneAuthForm from "@/components/auth/PhoneAuthForm";
import SocialAuth from "@/components/auth/SocialAuth";
import { useRouter, useSearchParams } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") || "/dashboard";

  const handleSuccess = () => {
    router.push(redirect);
    router.refresh();
  };

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1.5rem",
        background: "radial-gradient(circle at top right, rgba(41,163,245,0.08), transparent), radial-gradient(circle at bottom left, rgba(167,139,250,0.05), transparent)",
        backgroundColor: "#0a0f1e",
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        style={{
          width: "100%",
          maxWidth: "420px",
          padding: "2.5rem",
          background: "rgba(17, 24, 39, 0.8)",
          backdropFilter: "blur(20px)",
          border: "1px solid rgba(255,255,255,0.08)",
          borderRadius: "1.5rem",
          boxShadow: "0 25px 50px -12px rgba(0,0,0,0.5)",
          textAlign: "center",
        }}
      >
        <div style={{ marginBottom: "2rem" }}>
          <span style={{ fontSize: "2.5rem" }}>🩺</span>
          <h1 style={{ fontSize: "1.75rem", fontWeight: 800, marginTop: "1rem", color: "white" }}>
            Welcome back
          </h1>
          <p style={{ color: "#94a3b8", fontSize: "0.9rem", marginTop: "0.5rem" }}>
            Securely log in to your MedConnect account
          </p>
        </div>

        <PhoneAuthForm onSuccess={handleSuccess} />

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
          Don't have an account?{" "}
          <a
            href="/register"
            style={{ color: "#29a3f5", textDecoration: "none", fontWeight: 600 }}
          >
            Sign up
          </a>
        </p>
      </motion.div>
    </main>
  );
}
