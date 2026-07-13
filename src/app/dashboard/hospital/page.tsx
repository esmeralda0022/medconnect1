"use client";

import { useEffect, useState } from "react";
import { Building2, Users, Calendar, CheckCircle, Loader2, ArrowRight, Stethoscope, MapPin, Phone, Globe, LogOut, Home } from "lucide-react";
import Link from "next/link";

export default function HospitalDashboardPage() {
  const [user, setUser]     = useState<any>(null);
  const [stats, setStats]   = useState<any>({ doctorCount: "–", appointmentsToday: "–", isVerified: false });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch("/api/user/profile", { credentials: "include" });
        if (res.status === 401) { setLoading(false); window.location.href = "/login/hospital"; return; }
        if (!res.ok) { setLoading(false); return; }
        setUser((await res.json()).data);

        const statsRes = await fetch("/api/hospital/stats", { credentials: "include" });
        if (statsRes.ok) setStats((await statsRes.json()).data);
      } catch (err) {
        console.error("Hospital dashboard error:", err);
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
        <Loader2 size={40} className="animate-spin" style={{ color: "#34d399" }} />
      </div>
    );
  }

  if (!user) return null;
  const hospital = user?.hospitalProfile;

  return (
    <div style={{ minHeight: "100vh", background: "#0a0f1e" }}>
      {/* Navbar */}
      <nav style={{ position: "sticky", top: 0, zIndex: 50, background: "rgba(10,15,30,0.95)", backdropFilter: "blur(12px)", borderBottom: "1px solid rgba(255,255,255,0.07)", padding: "0 2rem", height: "64px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <span style={{ fontSize: "1.4rem" }}>🩺</span>
          <span style={{ fontWeight: 800, fontSize: "1.1rem", color: "white" }}>MedConnect</span>
          <span style={{ marginLeft: "0.5rem", fontSize: "0.7rem", fontWeight: 700, padding: "0.2rem 0.6rem", background: "rgba(52,211,153,0.15)", color: "#34d399", borderRadius: "999px", border: "1px solid rgba(52,211,153,0.3)" }}>HOSPITAL</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <Link href="/" style={{ color: "#94a3b8", textDecoration: "none", display: "flex", alignItems: "center", gap: "0.4rem", fontSize: "0.85rem" }}><Home size={15} /> Home</Link>
          <Link href="/dashboard/hospital/doctors" style={{ color: "#94a3b8", textDecoration: "none", fontSize: "0.85rem" }}>Doctors Roster</Link>
          <button onClick={handleLogout} style={{ display: "flex", alignItems: "center", gap: "0.4rem", background: "rgba(239,68,68,0.1)", color: "#ef4444", border: "1px solid rgba(239,68,68,0.2)", borderRadius: "0.6rem", padding: "0.4rem 0.9rem", cursor: "pointer", fontSize: "0.85rem", fontWeight: 600 }}>
            <LogOut size={14} /> Logout
          </button>
        </div>
      </nav>

      <div style={{ padding: "2.5rem", maxWidth: "1300px", margin: "0 auto" }}>
        <div style={{ marginBottom: "2.5rem", display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: "1rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
            <div style={{ padding: "0.75rem", background: "rgba(52,211,153,0.1)", borderRadius: "1rem", color: "#34d399" }}><Building2 size={28} /></div>
            <div>
              <h1 style={{ fontSize: "2rem", fontWeight: 800, color: "white" }}>{hospital?.name || user.name}</h1>
              <p style={{ color: "#94a3b8" }}>Hospital Management Dashboard</p>
            </div>
          </div>
          <Link href="/dashboard/hospital/doctors" style={{ padding: "0.65rem 1.25rem", background: "rgba(52,211,153,0.1)", color: "#34d399", border: "1px solid rgba(52,211,153,0.2)", borderRadius: "0.75rem", textDecoration: "none", fontWeight: 600, fontSize: "0.9rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <Stethoscope size={16} /> Manage Doctors
          </Link>
        </div>

        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: "1.5rem", marginBottom: "2.5rem" }}>
          {[
            { label: "Registered Doctors", value: stats.doctorCount, icon: <Users size={22} />, color: "#34d399" },
            { label: "Appointments Today", value: stats.appointmentsToday, icon: <Calendar size={22} />, color: "#29a3f5" },
            { label: "Verified Status", value: (stats.isVerified || hospital?.isVerified) ? "Verified" : "Pending", icon: <CheckCircle size={22} />, color: (stats.isVerified || hospital?.isVerified) ? "#34d399" : "#f59e0b" },
          ].map((stat, i) => (
            <div key={i} style={{ padding: "1.5rem", background: "rgba(17,24,39,0.8)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "1.25rem", display: "flex", alignItems: "center", gap: "1rem" }}>
              <div style={{ padding: "0.75rem", background: `${stat.color}15`, borderRadius: "0.75rem", color: stat.color }}>{stat.icon}</div>
              <div>
                <p style={{ color: "#64748b", fontSize: "0.8rem", fontWeight: 600 }}>{stat.label}</p>
                <h3 style={{ fontSize: "1.4rem", fontWeight: 800, color: "white" }}>{stat.value}</h3>
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(340px,1fr))", gap: "2rem" }}>
          <div style={{ padding: "2rem", background: "rgba(17,24,39,0.8)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "1.5rem" }}>
            <h3 style={{ fontSize: "1.1rem", fontWeight: 700, color: "white", marginBottom: "1.5rem" }}>Facility Information</h3>
            {hospital ? (
              <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
                {[
                  { icon: <Building2 size={18} />, label: "Registration No", value: hospital.registrationNo || "Not provided", color: "#34d399" },
                  { icon: <MapPin size={18} />, label: "Location", value: [hospital.city, hospital.state].filter(Boolean).join(", ") || "Not set", color: "#29a3f5" },
                  { icon: <Phone size={18} />, label: "Contact", value: hospital.phone || "Not set", color: "#a78bfa" },
                  { icon: <Globe size={18} />, label: "Website", value: hospital.website || "Not set", color: "#f59e0b" },
                ].map((item, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                    <div style={{ padding: "0.5rem", background: `${item.color}15`, borderRadius: "0.5rem", color: item.color }}>{item.icon}</div>
                    <div>
                      <p style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: 600 }}>{item.label}</p>
                      <p style={{ fontSize: "0.9rem", color: "white" }}>{item.value}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ textAlign: "center", padding: "2rem", color: "#64748b" }}>
                <Building2 size={40} style={{ margin: "0 auto 1rem", opacity: 0.3 }} />
                <p style={{ fontSize: "0.9rem" }}>Hospital profile not set up yet.</p>
              </div>
            )}
          </div>

          <div style={{ padding: "2rem", background: "rgba(17,24,39,0.8)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "1.5rem" }}>
            <h3 style={{ fontSize: "1.1rem", fontWeight: 700, color: "white", marginBottom: "1.5rem" }}>Quick Actions</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              {[
                { title: "Manage Doctors", desc: "View your affiliated doctors", href: "/dashboard/hospital/doctors", color: "#29a3f5", icon: <Stethoscope size={18} /> },
                { title: "Find Specialists", desc: "Search by specialization or city", href: "/doctors", color: "#a78bfa", icon: <Users size={18} /> },
                { title: "Book Appointment", desc: "Schedule a patient consultation", href: "/", color: "#34d399", icon: <Calendar size={18} /> },
              ].map((action, i) => (
                <Link key={i} href={action.href} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "1rem 1.25rem", background: `${action.color}08`, border: `1px solid ${action.color}20`, borderRadius: "1rem", textDecoration: "none" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                    <div style={{ padding: "0.5rem", background: `${action.color}15`, borderRadius: "0.5rem", color: action.color }}>{action.icon}</div>
                    <div>
                      <p style={{ color: "white", fontWeight: 600, fontSize: "0.9rem" }}>{action.title}</p>
                      <p style={{ color: "#64748b", fontSize: "0.75rem" }}>{action.desc}</p>
                    </div>
                  </div>
                  <ArrowRight size={16} style={{ color: action.color }} />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
