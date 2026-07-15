"use client";

import { useEffect, useState } from "react";
import { Calendar, Loader2, ArrowRight, CheckCircle, Stethoscope, TrendingUp, ChevronRight, LogOut, Home, Video } from "lucide-react";
import Link from "next/link";
import PracticeAnalytics from "@/components/dashboard/PracticeAnalytics";
import DoctorQueueManager from "@/components/dashboard/DoctorQueueManager";

export default function DoctorDashboardPage() {
  const [user, setUser]               = useState<any>(null);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading]         = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const userRes = await fetch("/api/user/profile", { credentials: "include" });
        if (userRes.status === 401) { setLoading(false); window.location.href = "/login/doctor"; return; }
        if (!userRes.ok) { setLoading(false); return; }
        setUser((await userRes.json()).data);

        const apptRes = await fetch("/api/appointments/doctor", { credentials: "include" });
        if (apptRes.ok) setAppointments((await apptRes.json()).data || []);
      } catch (err) {
        console.error("Doctor dashboard error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/login";
  };

  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh", background: "#0a0f1e" }}>
        <Loader2 size={40} className="animate-spin" style={{ color: "#a78bfa" }} />
      </div>
    );
  }

  if (!user) return null;

  const hasProfile = !!user?.doctorProfile;

  return (
    <div style={{ minHeight: "100vh", background: "#0a0f1e" }}>
      {/* Navbar */}
      <nav style={{ position: "sticky", top: 0, zIndex: 50, background: "rgba(10,15,30,0.95)", backdropFilter: "blur(12px)", borderBottom: "1px solid rgba(255,255,255,0.07)", padding: "0 2rem", height: "64px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <span style={{ fontSize: "1.4rem" }}>🩺</span>
          <span style={{ fontWeight: 800, fontSize: "1.1rem", color: "white" }}>MedConnect</span>
          <span style={{ marginLeft: "0.5rem", fontSize: "0.7rem", fontWeight: 700, padding: "0.2rem 0.6rem", background: "rgba(167,139,250,0.15)", color: "#a78bfa", borderRadius: "999px", border: "1px solid rgba(167,139,250,0.3)" }}>DOCTOR</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <Link href="/" style={{ color: "#94a3b8", textDecoration: "none", display: "flex", alignItems: "center", gap: "0.4rem", fontSize: "0.85rem" }}><Home size={15} /> Home</Link>
          <Link href="/dashboard/doctor/patients" style={{ color: "#94a3b8", textDecoration: "none", fontSize: "0.85rem" }}>Patients</Link>
          <Link href="/dashboard/doctor/appointments" style={{ color: "#94a3b8", textDecoration: "none", fontSize: "0.85rem" }}>Appointments</Link>
          <Link href="/dashboard/doctor/slots" style={{ color: "#94a3b8", textDecoration: "none", fontSize: "0.85rem" }}>Slots</Link>
          <Link href="/dashboard/doctor/profile" style={{ color: "#94a3b8", textDecoration: "none", fontSize: "0.85rem" }}>Profile</Link>
          <button onClick={handleLogout} style={{ display: "flex", alignItems: "center", gap: "0.4rem", background: "rgba(239,68,68,0.1)", color: "#ef4444", border: "1px solid rgba(239,68,68,0.2)", borderRadius: "0.6rem", padding: "0.4rem 0.9rem", cursor: "pointer", fontSize: "0.85rem", fontWeight: 600 }}>
            <LogOut size={14} /> Logout
          </button>
        </div>
      </nav>

      <div style={{ padding: "2rem", maxWidth: "1400px", margin: "0 auto" }}>
        <div style={{ marginBottom: "2.5rem", display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: "1rem" }}>
          <div>
            <h1 style={{ fontSize: "2rem", fontWeight: 800, color: "white" }}>Welcome, <span style={{ color: "#a78bfa" }}>Dr. {user.name}</span> 👋</h1>
            <p style={{ color: "#94a3b8", marginTop: "0.25rem" }}>Here&apos;s what&apos;s happening with your practice today.</p>
          </div>
          <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
            {!hasProfile && (
              <Link href="/dashboard/doctor/onboarding" style={{ padding: "0.65rem 1.25rem", background: "rgba(245,158,11,0.15)", color: "#f59e0b", border: "1px solid rgba(245,158,11,0.3)", borderRadius: "0.75rem", textDecoration: "none", fontWeight: 700, fontSize: "0.85rem" }}>
                ⚠️ Complete Profile
              </Link>
            )}
            <Link href="/dashboard/doctor/appointments" style={{ padding: "0.65rem 1.25rem", background: "rgba(167,139,250,0.1)", color: "#a78bfa", border: "1px solid rgba(167,139,250,0.2)", borderRadius: "0.75rem", textDecoration: "none", fontWeight: 600, fontSize: "0.85rem", display: "flex", alignItems: "center", gap: "0.4rem" }}>
              <Calendar size={15} /> Appointments
            </Link>
            <Link href="/dashboard/doctor/slots" style={{ padding: "0.65rem 1.25rem", background: "linear-gradient(135deg,#a78bfa,#7c3aed)", color: "white", borderRadius: "0.75rem", textDecoration: "none", fontWeight: 600, fontSize: "0.85rem", display: "flex", alignItems: "center", gap: "0.4rem" }}>
              Manage Slots <ArrowRight size={15} />
            </Link>
          </div>
        </div>

        {!hasProfile && (
          <div style={{ padding: "1.5rem 2rem", background: "rgba(245,158,11,0.08)", border: "1px solid rgba(245,158,11,0.2)", borderRadius: "1.25rem", marginBottom: "2rem", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "1rem" }}>
            <div>
              <h3 style={{ color: "#f59e0b", fontWeight: 700, marginBottom: "0.25rem" }}>Complete your doctor profile</h3>
              <p style={{ color: "#94a3b8", fontSize: "0.9rem" }}>Add your specializations, qualifications and availability to start receiving appointments.</p>
            </div>
            <Link href="/dashboard/doctor/onboarding" style={{ padding: "0.65rem 1.5rem", background: "#f59e0b", color: "black", borderRadius: "0.75rem", textDecoration: "none", fontWeight: 700, fontSize: "0.9rem" }}>Set Up Profile →</Link>
          </div>
        )}

        <PracticeAnalytics />

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(340px,1fr))", gap: "2rem", marginTop: "2rem" }}>
          <div style={{ padding: "2rem", background: "rgba(17,24,39,0.8)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "1.5rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
              <h3 style={{ fontSize: "1.1rem", fontWeight: 700, color: "white" }}>Upcoming Appointments</h3>
              <Link href="/dashboard/doctor/appointments" style={{ color: "#a78bfa", fontSize: "0.85rem", fontWeight: 600, textDecoration: "none" }}>View All</Link>
            </div>
            {appointments.length === 0 ? (
              <div style={{ textAlign: "center", padding: "3rem 1rem", color: "#64748b" }}>
                <Calendar size={32} style={{ margin: "0 auto 1rem", opacity: 0.3 }} />
                <p style={{ fontSize: "0.9rem" }}>No upcoming appointments.</p>
                <Link href="/dashboard/doctor/slots" style={{ color: "#a78bfa", textDecoration: "none", fontSize: "0.85rem", fontWeight: 600, display: "inline-block", marginTop: "1rem" }}>Manage availability →</Link>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                {appointments.slice(0, 5).map((app: any) => (
                  <div key={app.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "1rem", background: "rgba(255,255,255,0.03)", borderRadius: "1rem", border: "1px solid rgba(255,255,255,0.05)" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                      <div style={{ width: "40px", height: "40px", borderRadius: "0.75rem", background: "rgba(167,139,250,0.1)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.1rem" }}>👤</div>
                      <div>
                        <h4 style={{ fontSize: "0.9rem", fontWeight: 700, color: "white" }}>{app.patient?.name || "Patient"}</h4>
                        <p style={{ fontSize: "0.75rem", color: "#64748b" }}>{app.type} · {app.slot?.startTime}</p>
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: "0.5rem" }}>
                      {app.type === "VIDEO" && (
                        <Link href={`/consultation/meeting/${app.id}`} style={{ padding: "0.35rem 0.75rem", background: "rgba(41,163,245,0.15)", color: "#29a3f5", borderRadius: "0.5rem", fontSize: "0.75rem", fontWeight: 700, textDecoration: "none", display: "flex", alignItems: "center", gap: "0.3rem" }}><Video size={12} /> Join</Link>
                      )}
                      <ChevronRight size={18} style={{ color: "#475569" }} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
            <DoctorQueueManager doctorId={user.id} />

            <div style={{ padding: "2rem", background: "rgba(17,24,39,0.8)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "1.5rem" }}>
              <h3 style={{ fontSize: "1.1rem", fontWeight: 700, color: "white", marginBottom: "1.5rem" }}>Practice Overview</h3>
            {hasProfile ? (
              <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                  <div style={{ padding: "0.6rem", background: "rgba(167,139,250,0.1)", borderRadius: "0.75rem", color: "#a78bfa" }}><Stethoscope size={20} /></div>
                  <div>
                    <p style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: 600 }}>Specializations</p>
                    <p style={{ fontSize: "0.9rem", color: "white" }}>{(user.doctorProfile.specializations as string[]).join(", ")}</p>
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                  <div style={{ padding: "0.6rem", background: "rgba(52,211,153,0.1)", borderRadius: "0.75rem", color: "#34d399" }}><TrendingUp size={20} /></div>
                  <div>
                    <p style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: 600 }}>Consultation Fee</p>
                    <p style={{ fontSize: "0.9rem", color: "white" }}>₹{user.doctorProfile.consultationFee}</p>
                  </div>
                </div>
                <div style={{ paddingTop: "1rem", borderTop: "1px solid rgba(255,255,255,0.06)" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", background: "rgba(52,211,153,0.05)", padding: "0.6rem 1rem", borderRadius: "0.75rem" }}>
                    <CheckCircle size={16} style={{ color: "#34d399" }} />
                    <span style={{ fontSize: "0.85rem", fontWeight: 700, color: "#34d399" }}>{user.doctorProfile.isVerified ? "Verified Doctor" : "Verification Pending"}</span>
                  </div>
                </div>
              </div>
            ) : (
              <div style={{ textAlign: "center", padding: "2rem", color: "#64748b" }}>
                <Stethoscope size={36} style={{ margin: "0 auto 1rem", opacity: 0.3 }} />
                <p style={{ fontSize: "0.9rem", marginBottom: "1rem" }}>Profile not set up yet.</p>
                <Link href="/dashboard/doctor/onboarding" style={{ padding: "0.6rem 1.25rem", background: "rgba(167,139,250,0.15)", color: "#a78bfa", borderRadius: "0.75rem", textDecoration: "none", fontWeight: 700, fontSize: "0.85rem" }}>Complete Onboarding →</Link>
              </div>
            )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
