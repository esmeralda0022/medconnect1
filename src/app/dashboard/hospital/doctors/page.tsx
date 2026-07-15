"use client";

import { useEffect, useState } from "react";
import { Users, Loader2, ArrowLeft, Plus, Mail, Phone, Calendar, Search, Building2 } from "lucide-react";
import Link from "next/link";
import AddDoctorModal from "@/components/hospital/AddDoctorModal";

export default function HospitalDoctorsPage() {
  const [doctors, setDoctors] = useState<Array<{
    id: string;
    totalAppointments: number;
    specializations: string[];
    user: { name: string; email: string; phone: string | null; avatar: string | null };
  }>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchDoctors = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/hospital/doctors", { credentials: "include" });
      const { data } = await res.json();
      if (!res.ok) throw new Error("Failed to load doctors");
      setDoctors(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error loading doctors");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, []);

  const filteredDoctors = doctors.filter((doc) => 
    doc.user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    doc.user.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading && doctors.length === 0) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh", background: "#0a0f1e" }}>
        <Loader2 size={40} className="animate-spin" style={{ color: "#34d399" }} />
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: "#0a0f1e", padding: "2rem" }}>
      <header style={{ maxWidth: "1200px", margin: "0 auto 2.5rem" }}>
        <Link href="/dashboard/hospital" style={{ color: "#94a3b8", textDecoration: "none", display: "inline-flex", alignItems: "center", gap: "0.4rem", fontSize: "0.9rem", marginBottom: "1.5rem", transition: "color 0.2s" }} className="hover:text-white">
          <ArrowLeft size={16} /> Back to Dashboard
        </Link>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: "1rem" }}>
          <div>
            <h1 style={{ fontSize: "2rem", fontWeight: 800, color: "white", display: "flex", alignItems: "center", gap: "0.75rem" }}>
              <Users size={32} style={{ color: "#34d399" }} /> Doctor Roster
            </h1>
            <p style={{ color: "#94a3b8", marginTop: "0.25rem" }}>Manage doctors affiliated with your hospital</p>
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            style={{ padding: "0.75rem 1.5rem", background: "#34d399", color: "#064e3b", border: "none", borderRadius: "1rem", fontWeight: 700, display: "flex", alignItems: "center", gap: "0.5rem", cursor: "pointer", transition: "transform 0.2s" }}
            onMouseOver={(e) => (e.currentTarget.style.transform = "translateY(-2px)")}
            onMouseOut={(e) => (e.currentTarget.style.transform = "none")}
          >
            <Plus size={18} /> Add Doctor
          </button>
        </div>
      </header>

      <main style={{ maxWidth: "1200px", margin: "0 auto" }}>
        {/* Search */}
        <div style={{ position: "relative", marginBottom: "2rem", maxWidth: "400px" }}>
          <Search size={18} style={{ position: "absolute", left: "1.25rem", top: "50%", transform: "translateY(-50%)", color: "#64748b" }} />
          <input 
            type="text" 
            placeholder="Search doctors by name or email..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ width: "100%", padding: "0.875rem 1.25rem 0.875rem 3rem", background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "1rem", color: "white", outline: "none" }}
          />
        </div>

        {error ? (
          <div style={{ padding: "2rem", textAlign: "center", background: "rgba(239,68,68,0.1)", color: "#fca5a5", borderRadius: "1rem", border: "1px solid rgba(239,68,68,0.2)" }}>
            <p>{error}</p>
          </div>
        ) : filteredDoctors.length === 0 ? (
          <div style={{ padding: "4rem 2rem", textAlign: "center", background: "rgba(17,24,39,0.8)", border: "1px solid rgba(255,255,255,0.05)", borderRadius: "1.5rem", color: "#64748b" }}>
            <Users size={48} style={{ margin: "0 auto 1.5rem", opacity: 0.3 }} />
            <h3 style={{ fontSize: "1.2rem", fontWeight: 700, color: "white", marginBottom: "0.5rem" }}>No Doctors Found</h3>
            <p style={{ marginBottom: "1.5rem" }}>You haven&apos;t affiliated any doctors with your hospital yet.</p>
            <button onClick={() => setIsModalOpen(true)} style={{ padding: "0.6rem 1.25rem", background: "rgba(52,211,153,0.1)", color: "#34d399", border: "1px solid rgba(52,211,153,0.2)", borderRadius: "999px", fontWeight: 600, cursor: "pointer" }}>
              Add Your First Doctor
            </button>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(350px, 1fr))", gap: "1.5rem" }}>
            {filteredDoctors.map((doc) => (
              <div key={doc.id} style={{ padding: "1.5rem", background: "rgba(17,24,39,0.8)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "1.5rem", transition: "transform 0.2s" }} onMouseOver={(e) => (e.currentTarget.style.transform = "translateY(-4px)")} onMouseOut={(e) => (e.currentTarget.style.transform = "none")}>
                <div style={{ display: "flex", gap: "1rem", marginBottom: "1.5rem" }}>
                  <div style={{ width: "60px", height: "60px", borderRadius: "1rem", background: "rgba(52,211,153,0.1)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.5rem", color: "#34d399", fontWeight: 800 }}>
                    {doc.user.name.charAt(0)}
                  </div>
                  <div>
                    <h3 style={{ fontSize: "1.2rem", fontWeight: 700, color: "white" }}>Dr. {doc.user.name}</h3>
                    <p style={{ color: "#34d399", fontSize: "0.85rem", fontWeight: 600 }}>
                      {Array.isArray(doc.specializations) ? doc.specializations.join(", ") : "Specialist"}
                    </p>
                  </div>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", marginBottom: "1.5rem" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", color: "#94a3b8", fontSize: "0.85rem" }}>
                    <Mail size={16} /> {doc.user.email}
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", color: "#94a3b8", fontSize: "0.85rem" }}>
                    <Phone size={16} /> {doc.user.phone || "No phone provided"}
                  </div>
                </div>

                <div style={{ padding: "1rem", background: "rgba(255,255,255,0.03)", borderRadius: "1rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <Calendar size={18} style={{ color: "#29a3f5" }} />
                    <span style={{ color: "#cbd5e1", fontSize: "0.9rem", fontWeight: 600 }}>Total Appointments</span>
                  </div>
                  <span style={{ fontSize: "1.1rem", fontWeight: 800, color: "white" }}>{doc.totalAppointments || 0}</span>
                </div>

                <div style={{ display: "flex", gap: "1rem", marginTop: "1rem" }}>
                  <Link 
                    href={`/dashboard/hospital/doctors/${doc.id}/edit`}
                    style={{ flex: 1, padding: "0.6rem", textAlign: "center", background: "rgba(255,255,255,0.05)", color: "white", borderRadius: "0.5rem", fontSize: "0.85rem", fontWeight: 600, textDecoration: "none", transition: "background 0.2s" }}
                    className="hover:bg-white/10"
                  >
                    Edit Profile
                  </Link>
                  <Link 
                    href={`/dashboard/hospital/doctors/${doc.id}/slots`}
                    style={{ flex: 1, padding: "0.6rem", textAlign: "center", background: "rgba(41,163,245,0.1)", color: "#29a3f5", borderRadius: "0.5rem", fontSize: "0.85rem", fontWeight: 600, textDecoration: "none", transition: "background 0.2s" }}
                    className="hover:bg-blue-500/20"
                  >
                    Manage Slots
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <AddDoctorModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSuccess={fetchDoctors} 
      />
    </div>
  );
}
