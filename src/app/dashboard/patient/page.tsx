"use client";

import { useEffect, useState } from "react";
import { Settings, Calendar, Star, Plus, Clock, FileText, Loader2, Video, LogOut, Home } from "lucide-react";
import Link from "next/link";
import ReviewModal from "@/components/booking/ReviewModal";
import PatientQueueTracker from "@/components/dashboard/PatientQueueTracker";

export default function PatientDashboardPage() {
  const [user, setUser]                 = useState<any>(null);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading]           = useState(true);
  const [authError, setAuthError]       = useState(false);
  const [reviewTarget, setReviewTarget] = useState<any>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const userRes = await fetch("/api/user/profile", { credentials: "include" });
        if (userRes.status === 401) { setAuthError(true); setLoading(false); return; }
        if (!userRes.ok) { setLoading(false); return; }
        const userData = await userRes.json();
        setUser(userData.data);

        const appRes = await fetch("/api/appointments", { credentials: "include" });
        if (appRes.ok) setAppointments((await appRes.json()).data || []);
      } catch (err) {
        console.error("Dashboard error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
    window.location.href = "/login";
  };

  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh", background: "var(--surface)" }}>
        <Loader2 className="animate-spin" style={{ color: "#29a3f5" }} size={40} />
      </div>
    );
  }

  if (authError) {
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "100vh", background: "var(--surface)", gap: "1rem" }}>
        <p style={{ color: "var(--text-secondary)", fontSize: "1rem" }}>Your session has expired. Please log in again.</p>
        <Link href="/login/patient" style={{ padding: "0.75rem 2rem", background: "linear-gradient(135deg,#29a3f5,#1068b1)", color: "white", borderRadius: "999px", textDecoration: "none", fontWeight: 700 }}>Go to Login</Link>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div style={{ minHeight: "100vh", background: "var(--surface)" }}>
      {/* Navbar */}
      <nav style={{ position: "sticky", top: 0, zIndex: 50, background: "var(--surface-nav)", backdropFilter: "blur(12px)", borderBottom: "1px solid var(--border)", padding: "0 2rem", height: "64px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <span style={{ fontSize: "1.4rem" }}>🩺</span>
          <span style={{ fontWeight: 800, fontSize: "1.1rem", color: "var(--text-primary)" }}>MedConnect</span>
          <span style={{ marginLeft: "0.5rem", fontSize: "0.7rem", fontWeight: 700, padding: "0.2rem 0.6rem", background: "rgba(41,163,245,0.15)", color: "#29a3f5", borderRadius: "999px", border: "1px solid rgba(41,163,245,0.3)" }}>PATIENT</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <Link href="/" style={{ color: "var(--text-secondary)", textDecoration: "none", display: "flex", alignItems: "center", gap: "0.4rem", fontSize: "0.85rem" }}><Home size={15} /> Home</Link>
          <Link href="/dashboard/patient/profile" style={{ color: "var(--text-secondary)", textDecoration: "none", fontSize: "0.85rem" }}>Profile</Link>
          <Link href="/dashboard/patient/vault" style={{ color: "var(--text-secondary)", textDecoration: "none", fontSize: "0.85rem" }}>Health Vault</Link>
          <Link href="/dashboard/patient/prescriptions" style={{ color: "var(--text-secondary)", textDecoration: "none", fontSize: "0.85rem" }}>Prescriptions</Link>
          <Link href="/doctors" style={{ color: "var(--text-secondary)", textDecoration: "none", fontSize: "0.85rem" }}>Find Doctors</Link>
          <button onClick={handleLogout} style={{ display: "flex", alignItems: "center", gap: "0.4rem", background: "rgba(239,68,68,0.1)", color: "#ef4444", border: "1px solid rgba(239,68,68,0.2)", borderRadius: "0.6rem", padding: "0.4rem 0.9rem", cursor: "pointer", fontSize: "0.85rem", fontWeight: 600 }}>
            <LogOut size={14} /> Logout
          </button>
        </div>
      </nav>

      <div style={{ padding: "2rem", maxWidth: "1200px", margin: "0 auto" }}>
        {/* Header */}
        <div style={{ marginBottom: "2.5rem", display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: "1rem" }}>
          <div>
            <h1 style={{ fontSize: "2rem", fontWeight: 800, color: "var(--text-primary)" }}>Hello, <span style={{ color: "#29a3f5" }}>{user.name}</span> 👋</h1>
            <p style={{ color: "var(--text-secondary)", marginTop: "0.25rem" }}>Your health summary and upcoming visits.</p>
          </div>
          <div style={{ display: "flex", gap: "0.75rem" }}>
            <Link href="/dashboard/patient/profile" style={{ padding: "0.6rem 1.25rem", fontSize: "0.9rem", textDecoration: "none", display: "inline-flex", alignItems: "center", gap: "0.4rem", background: "var(--surface-input)", color: "var(--text-primary)", borderRadius: "999px", border: "1px solid var(--border)" }}>
              <Settings size={16} /> Edit Profile
            </Link>
            <Link href="/" style={{ padding: "0.6rem 1.25rem", fontSize: "0.9rem", textDecoration: "none", display: "inline-flex", alignItems: "center", gap: "0.4rem", background: "linear-gradient(135deg,#29a3f5,#1068b1)", color: "white", borderRadius: "999px", fontWeight: 600 }}>
              <Plus size={16} /> Book Appointment
            </Link>
          </div>
        </div>

        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", gap: "1.5rem", marginBottom: "3rem" }}>
          {[
            { icon: <Calendar size={24} />, label: "Upcoming Visits", value: appointments.filter(a => ["PENDING","CONFIRMED"].includes(a.status)).length, color: "#29a3f5" },
            { icon: <Star size={24} />, label: "Total Consultations", value: appointments.length, color: "#f59e0b" },
            { icon: <FileText size={24} />, label: "Medical Records", value: appointments.filter(a => a.status === "COMPLETED").length, color: "#a78bfa" },
          ].map((s, i) => (
            <div key={i} style={{ padding: "1.5rem", background: "var(--card-bg)", border: "1px solid var(--border)", borderRadius: "1.25rem", display: "flex", alignItems: "center", gap: "1rem" }}>
              <div style={{ padding: "0.75rem", background: `${s.color}15`, borderRadius: "1rem", color: s.color }}>{s.icon}</div>
              <div>
                <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", fontWeight: 600 }}>{s.label}</p>
                <h3 style={{ fontSize: "1.5rem", fontWeight: 800, color: "var(--text-primary)" }}>{s.value}</h3>
              </div>
            </div>
          ))}
        </div>

        {(() => {
          const today = new Date().toDateString();
          const todayAppt = appointments.find(a => 
            (a.status === "CONFIRMED" || a.status === "IN_PROGRESS") && 
            new Date(a.date).toDateString() === today
          );
          if (todayAppt) {
            return <PatientQueueTracker doctorId={todayAppt.doctorId} />;
          }
          return null;
        })()}

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(380px,1fr))", gap: "2rem" }}>
          {/* Appointments */}
          <div style={{ padding: "2rem", background: "var(--card-bg)", border: "1px solid var(--border)", borderRadius: "1.5rem" }}>
            <h3 style={{ fontSize: "1.1rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: "1.5rem" }}>Recent Appointments</h3>
            {appointments.length === 0 ? (
              <div style={{ textAlign: "center", padding: "3rem 1rem", color: "var(--text-muted)" }}>
                <Clock size={32} style={{ margin: "0 auto 1rem", opacity: 0.3 }} />
                <p style={{ fontSize: "0.9rem" }}>No appointments yet.</p>
                <Link href="/" style={{ color: "#29a3f5", textDecoration: "none", fontSize: "0.85rem", fontWeight: 600, display: "inline-block", marginTop: "1rem" }}>Find a doctor →</Link>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                {appointments.slice(0, 5).map((app) => (
                  <div key={app.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "1rem", background: "var(--surface-input)", borderRadius: "1rem", border: "1px solid var(--border)" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                      <div style={{ width: "44px", height: "44px", borderRadius: "0.75rem", background: "rgba(41,163,245,0.1)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.2rem" }}>🩺</div>
                      <div>
                        <h4 style={{ fontSize: "0.95rem", fontWeight: 700, color: "var(--text-primary)" }}>Dr. {app.doctorName}</h4>
                        <p style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>{new Date(app.date).toLocaleDateString()} at {app.time}</p>
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                      {app.status === "COMPLETED" ? (
                        <button onClick={() => setReviewTarget(app)} style={{ padding: "0.4rem 0.8rem", borderRadius: "0.6rem", background: "rgba(245,158,11,0.1)", color: "#f59e0b", fontSize: "0.75rem", fontWeight: 700, border: "1px solid rgba(245,158,11,0.2)", cursor: "pointer" }}>Rate</button>
                      ) : app.type === "VIDEO" ? (
                        <Link href={`/consultation/meeting/${app.id}`} style={{ padding: "0.4rem 0.8rem", borderRadius: "0.6rem", background: "rgba(41,163,245,0.15)", color: "#29a3f5", fontSize: "0.75rem", fontWeight: 700, textDecoration: "none", display: "flex", alignItems: "center", gap: "0.3rem" }}><Video size={12} /> Join</Link>
                      ) : (
                        <span style={{ padding: "0.3rem 0.7rem", borderRadius: "0.5rem", background: "var(--surface-input)", color: "var(--text-secondary)", fontSize: "0.75rem", fontWeight: 600, textTransform: "capitalize" }}>{app.status.toLowerCase()}</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Links */}
          <div style={{ padding: "2rem", background: "var(--card-bg)", border: "1px solid var(--border)", borderRadius: "1.5rem" }}>
            <h3 style={{ fontSize: "1.1rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: "1.5rem" }}>Quick Access</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              {[
                { href: "/doctors", icon: "🔍", title: "Find Doctors", desc: "Search by symptom or specialization", color: "#29a3f5" },
                { href: "/dashboard/patient/vault", icon: "📋", title: "Health Vault", desc: "View your medical records & history", color: "#a78bfa" },
                { href: "/dashboard/patient/prescriptions", icon: "💊", title: "My Prescriptions", desc: "Upload & manage prescriptions", color: "#34d399" },
                { href: "/dashboard/patient/profile", icon: "👤", title: "My Profile", desc: "Update your health information", color: "#f59e0b" },
              ].map((item, i) => (
                <Link key={i} href={item.href} style={{ display: "flex", alignItems: "center", gap: "1rem", padding: "1rem 1.25rem", background: `${item.color}08`, border: `1px solid ${item.color}20`, borderRadius: "1rem", textDecoration: "none" }}>
                  <span style={{ fontSize: "1.4rem" }}>{item.icon}</span>
                  <div>
                    <p style={{ color: "var(--text-primary)", fontWeight: 600, fontSize: "0.9rem" }}>{item.title}</p>
                    <p style={{ color: "var(--text-muted)", fontSize: "0.78rem" }}>{item.desc}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      {reviewTarget && (
        <ReviewModal isOpen={!!reviewTarget} appointmentId={reviewTarget.id} doctorName={reviewTarget.doctorName} onClose={() => setReviewTarget(null)} onSuccess={() => setReviewTarget(null)} />
      )}
    </div>
  );
}
