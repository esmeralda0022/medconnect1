"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, Lock, User, Eye, EyeOff, Loader2, ArrowRight } from "lucide-react";

interface AuthFormProps {
  role: "PATIENT" | "DOCTOR" | "HOSPITAL";
  mode: "login" | "register";
  onSuccess: (role: string) => void;
}

const ROLE_CONFIG = {
  PATIENT:  { color: "#29a3f5", icon: "🧑‍⚕️", label: "Patient",  bg: "rgba(41,163,245,0.08)",  border: "rgba(41,163,245,0.3)"  },
  DOCTOR:   { color: "#a78bfa", icon: "👨‍⚕️", label: "Doctor",   bg: "rgba(167,139,250,0.08)", border: "rgba(167,139,250,0.3)" },
  HOSPITAL: { color: "#34d399", icon: "🏥",   label: "Hospital", bg: "rgba(52,211,153,0.08)",  border: "rgba(52,211,153,0.3)"  },
};

export default function AuthForm({ role, mode, onSuccess }: AuthFormProps) {
  const [name, setName]         = useState("");
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState<string | null>(null);
  const [info, setInfo]         = useState<string | null>(null);

  const cfg = ROLE_CONFIG[role];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setError(null); setInfo(null);

    try {
      const endpoint = mode === "register" ? "/api/auth/register" : "/api/auth/login";
      const body = mode === "register"
        ? { name, email, password, role }
        : { email, password, role };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (!res.ok) {
        // Role mismatch — guide user to correct page
        if (res.status === 403 && data.correctRole) {
          throw new Error(data.error);
        }
        // Account already exists on register
        if (res.status === 409) {
          throw new Error(data.error || "An account with this email already exists.");
        }
        throw new Error(data.error || "Something went wrong");
      }

      onSuccess(data.data.role);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  const inputStyle: React.CSSProperties = {
    width: "100%",
    padding: "0.8rem 1rem 0.8rem 2.75rem",
    background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: "0.75rem",
    color: "white",
    outline: "none",
    fontSize: "0.9rem",
    boxSizing: "border-box",
  };

  const iconStyle: React.CSSProperties = {
    position: "absolute",
    left: "0.85rem",
    top: "50%",
    transform: "translateY(-50%)",
    color: "#64748b",
    pointerEvents: "none",
  };

  return (
    <div style={{ width: "100%" }}>
      {/* Role Badge */}
      <div style={{ display: "flex", justifyContent: "center", marginBottom: "1.5rem" }}>
        <div style={{ padding: "0.5rem 1.25rem", background: cfg.bg, border: `1px solid ${cfg.border}`, borderRadius: "999px", display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <span style={{ fontSize: "1.1rem" }}>{cfg.icon}</span>
          <span style={{ color: cfg.color, fontWeight: 700, fontSize: "0.85rem" }}>{cfg.label} Account</span>
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.form
          key={mode}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          onSubmit={handleSubmit}
          style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}
        >
          {mode === "register" && (
            <div style={{ position: "relative" }}>
              <User size={16} style={iconStyle} />
              <input type="text" placeholder={role === "HOSPITAL" ? "Hospital / Organization name" : "Full name"} value={name} onChange={(e) => setName(e.target.value)} required style={inputStyle} />
            </div>
          )}

          <div style={{ position: "relative" }}>
            <Mail size={16} style={iconStyle} />
            <input type="email" placeholder="Email address" value={email} onChange={(e) => setEmail(e.target.value)} required style={inputStyle} />
          </div>

          <div style={{ position: "relative" }}>
            <Lock size={16} style={iconStyle} />
            <input
              type={showPass ? "text" : "password"}
              placeholder={mode === "register" ? "Create password (min 6 chars)" : "Password"}
              value={password} onChange={(e) => setPassword(e.target.value)}
              required minLength={6}
              style={{ ...inputStyle, paddingRight: "2.75rem" }}
            />
            <button type="button" onClick={() => setShowPass(!showPass)} style={{ position: "absolute", right: "0.85rem", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: "#64748b", cursor: "pointer", padding: 0 }}>
              {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>

          <button
            type="submit" disabled={loading}
            style={{
              display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem",
              width: "100%", padding: "0.85rem",
              background: loading ? "rgba(255,255,255,0.1)" : `linear-gradient(135deg, ${cfg.color}, ${cfg.color}cc)`,
              color: "white", border: "none", borderRadius: "0.75rem",
              fontWeight: 700, fontSize: "0.95rem", cursor: loading ? "not-allowed" : "pointer",
              transition: "all 0.2s", marginTop: "0.25rem",
            }}
          >
            {loading ? <Loader2 size={18} className="animate-spin" /> : (
              <>{mode === "register" ? "Create Account" : "Sign In"} <ArrowRight size={16} /></>
            )}
          </button>
        </motion.form>
      </AnimatePresence>

      {error && (
        <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }}
          style={{ marginTop: "1rem", padding: "0.75rem 1rem", background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.25)", borderRadius: "0.75rem", color: "#f87171", fontSize: "0.85rem", textAlign: "center" }}>
          {error}
        </motion.div>
      )}
      {info && (
        <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }}
          style={{ marginTop: "1rem", padding: "0.75rem 1rem", background: "rgba(52,211,153,0.1)", border: "1px solid rgba(52,211,153,0.25)", borderRadius: "0.75rem", color: "#34d399", fontSize: "0.85rem", textAlign: "center" }}>
          {info}
        </motion.div>
      )}
    </div>
  );
}
