"use client";
/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars */

import Link from "next/link";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { useEffect, useState } from "react";
import { LayoutDashboard, LogOut } from "lucide-react";

const ROLE_DASHBOARDS: Record<string, string> = {
  PATIENT:    "/dashboard/patient",
  DOCTOR:     "/dashboard/doctor",
  HOSPITAL:   "/dashboard/hospital",
  ADMIN:      "/dashboard/admin",
  SUPER_ADMIN:"/dashboard/admin",
};

function decodeJwtPayload(token: string) {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const payload = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const data = JSON.parse(atob(payload));
    if (data.exp && data.exp * 1000 < Date.now()) return null;
    return data as { userId: string; name: string; role: string; email: string };
  } catch { return null; }
}

function getCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(new RegExp("(^| )" + name + "=([^;]+)"));
  return match ? decodeURIComponent(match[2]) : null;
}

export default function LandingNav() {
  const [user, setUser]       = useState<{ name: string; role: string } | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    // mc_token is httpOnly — can't read from JS directly.
    // Instead, hit /api/auth/me which reads the cookie server-side.
    fetch("/api/auth/me", { credentials: "include" })
      .then((r) => r.ok ? r.json() : null)
      .then((d) => { if (d?.data) setUser({ name: d.data.name, role: d.data.role }); })
      .catch(() => {});
  }, []);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
    setUser(null);
    window.location.href = "/";
  };

  const dashboardHref = user ? (ROLE_DASHBOARDS[user.role] ?? "/dashboard/patient") : "/dashboard";

  return (
    <nav style={{
      position: "sticky", top: 0, zIndex: 50,
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "1rem 2rem",
      background: "var(--surface-nav)",
      backdropFilter: "blur(12px)",
      borderBottom: "1px solid var(--border)",
    }}>
      {/* Logo */}
      <Link href="/" style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "1.2rem", fontWeight: 800, letterSpacing: "-0.03em", textDecoration: "none" }}>
        <span style={{ fontSize: "1.4rem" }}>🩺</span>
        <span style={{ background: "linear-gradient(135deg,#29a3f5,#a78bfa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
          MedConnect
        </span>
      </Link>

      {/* Right side */}
      <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
        <a href="#how-it-works" style={{ color: "var(--text-secondary)", fontSize: "0.9rem", textDecoration: "none" }}>
          How it works
        </a>

        <ThemeToggle />

        {!mounted ? (
          // Skeleton while checking auth — prevents flicker
          <div style={{ width: "120px", height: "36px", borderRadius: "999px", background: "var(--surface-input)" }} />
        ) : user ? (
          // ── Logged in ──────────────────────────────────────────────
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <span style={{ color: "var(--text-secondary)", fontSize: "0.85rem" }}>
              Hi, <strong style={{ color: "var(--text-primary)" }}>{user.name.split(" ")[0]}</strong>
            </span>
            <Link
              href={dashboardHref}
              style={{
                display: "inline-flex", alignItems: "center", gap: "0.4rem",
                padding: "0.5rem 1.25rem", fontSize: "0.875rem", fontWeight: 600,
                background: "linear-gradient(135deg,#29a3f5,#1068b1)",
                color: "white", borderRadius: "999px", textDecoration: "none",
                border: "none",
              }}
            >
              <LayoutDashboard size={15} /> Dashboard
            </Link>
            <button
              onClick={handleLogout}
              style={{
                display: "inline-flex", alignItems: "center", gap: "0.4rem",
                padding: "0.5rem 1rem", fontSize: "0.875rem", fontWeight: 600,
                background: "rgba(239,68,68,0.1)", color: "#ef4444",
                border: "1px solid rgba(239,68,68,0.2)", borderRadius: "999px", cursor: "pointer",
              }}
            >
              <LogOut size={14} /> Logout
            </button>
          </div>
        ) : (
          // ── Not logged in ──────────────────────────────────────────
          <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
            <Link href="/login" className="btn-ghost" style={{ padding: "0.5rem 1.25rem", fontSize: "0.875rem" }}>
              Log in
            </Link>
            <Link href="/register" className="btn-primary" style={{ padding: "0.5rem 1.25rem", fontSize: "0.875rem" }}>
              Get Started
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
}
