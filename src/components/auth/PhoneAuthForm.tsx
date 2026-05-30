"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Loader2, Phone, ArrowRight, ShieldCheck } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface PhoneAuthFormProps {
  role?: string;
  onSuccess?: () => void;
}

export default function PhoneAuthForm({ role = "PATIENT", onSuccess }: PhoneAuthFormProps) {
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const supabase = createClient();

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone.trim()) return;
    setIsLoading(true);
    setError(null);

    try {
      const { error } = await supabase.auth.signInWithOtp({
        phone: phone.startsWith("+") ? phone : `+91${phone}`, // Default to India
      });

      if (error) throw error;
      setStep("otp");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send OTP");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp.trim()) return;
    setIsLoading(true);
    setError(null);

    try {
      const { error, data } = await supabase.auth.verifyOtp({
        phone: phone.startsWith("+") ? phone : `+91${phone}`,
        token: otp,
        type: "sms",
      });

      if (error) throw error;

      // Sync user with our DB
      const syncResponse = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: phone.startsWith("+") ? phone : `+91${phone}`,
          name: data.user?.user_metadata?.full_name || phone,
          role,
        }),
      });

      if (!syncResponse.ok) console.warn("Failed to sync user with DB");

      if (onSuccess) onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid OTP");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ width: "100%" }}>
      <AnimatePresence mode="wait">
        {step === "phone" ? (
          <motion.form
            key="phone-step"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            onSubmit={handleSendOtp}
            style={{ display: "flex", flexDirection: "column", gap: "1rem" }}
          >
            <div style={{ position: "relative" }}>
              <Phone
                size={18}
                style={{
                  position: "absolute",
                  left: "12px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "#64748b",
                }}
              />
              <input
                type="tel"
                placeholder="Phone number (+91...)"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                style={{
                  width: "100%",
                  padding: "0.75rem 1rem 0.75rem 2.5rem",
                  background: "rgba(255,255,255,0.04)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: "0.75rem",
                  color: "white",
                  outline: "none",
                }}
              />
            </div>
            <button type="submit" disabled={isLoading} className="btn-primary" style={{ width: "100%", justifyContent: "center" }}>
              {isLoading ? <Loader2 className="animate-spin" /> : "Send OTP"}
            </button>
          </motion.form>
        ) : (
          <motion.form
            key="otp-step"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            onSubmit={handleVerifyOtp}
            style={{ display: "flex", flexDirection: "column", gap: "1rem" }}
          >
            <div style={{ position: "relative" }}>
              <ShieldCheck
                size={18}
                style={{
                  position: "absolute",
                  left: "12px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "#64748b",
                }}
              />
              <input
                type="text"
                placeholder="6-digit OTP"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                maxLength={6}
                required
                style={{
                  width: "100%",
                  padding: "0.75rem 1rem 0.75rem 2.5rem",
                  background: "rgba(255,255,255,0.04)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: "0.75rem",
                  color: "white",
                  outline: "none",
                  letterSpacing: "0.5em",
                  textAlign: "center",
                }}
              />
            </div>
            <button type="submit" disabled={isLoading} className="btn-primary" style={{ width: "100%", justifyContent: "center", background: "linear-gradient(135deg, #22c55e, #16a34a)" }}>
              {isLoading ? <Loader2 className="animate-spin" /> : "Verify & Log in"}
            </button>
            <button
              type="button"
              onClick={() => setStep("phone")}
              style={{ background: "none", border: "none", color: "#64748b", fontSize: "0.8rem", cursor: "pointer" }}
            >
              ← Back to phone
            </button>
          </motion.form>
        )}
      </AnimatePresence>

      {error && (
        <p style={{ marginTop: "1rem", color: "#ef4444", fontSize: "0.85rem", textAlign: "center" }}>
          {error}
        </p>
      )}
    </div>
  );
}
