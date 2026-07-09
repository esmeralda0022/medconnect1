"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, Search, Users, Calendar, FileText, ChevronRight, Loader2, User } from "lucide-react";
import Link from "next/link";

const card: React.CSSProperties = {
  padding: "1.5rem",
  background: "rgba(17,24,39,0.8)",
  border: "1px solid rgba(255,255,255,0.07)",
  borderRadius: "1.25rem",
};

export default function DoctorPatientsPage() {
  const [patients, setPatients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<any>(null);
  const [patientRecords, setPatientRecords] = useState<any>(null);
  const [loadingRecords, setLoadingRecords] = useState(false);

  useEffect(() => {
    fetch("/api/doctor/patients")
      .then((r) => r.json())
      .then((d) => setPatients(d.data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const openPatient = async (patient: any) => {
    setSelected(patient);
    setLoadingRecords(true);
    try {
      const r = await fetch(`/api/doctor/patients/${patient.id}/records`);
      const d = await r.json();
      setPatientRecords(d.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingRecords(false);
    }
  };

  const filtered = patients.filter((p) =>
    !search || p.name.toLowerCase().includes(search.toLowerCase()) || (p.email || "").toLowerCase().includes(search.toLowerCase()) || (p.phone || "").includes(search)
  );

  return (
    <div style={{ minHeight: "100vh", background: "#0a0f1e", padding: "2rem" }}>
      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
        <Link href="/dashboard/doctor" style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", color: "#64748b", textDecoration: "none", fontSize: "0.85rem", marginBottom: "1.5rem" }}>
          <ArrowLeft size={15} /> Back to Dashboard
        </Link>
        <div style={{ marginBottom: "2rem" }}>
          <h1 style={{ fontSize: "1.8rem", fontWeight: 800, color: "white" }}>Patient Management</h1>
          <p style={{ color: "#94a3b8", marginTop: "0.25rem" }}>View and manage all patients who have consulted with you</p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: selected ? "1fr 1.4fr" : "1fr", gap: "2rem" }}>
          {/* Patient List */}
          <div>
            {/* Search */}
            <div style={{ position: "relative", marginBottom: "1.25rem" }}>
              <Search size={16} style={{ position: "absolute", left: "1rem", top: "50%", transform: "translateY(-50%)", color: "#64748b" }} />
              <input
                value={search} onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, email or phone…"
                style={{ width: "100%", padding: "0.75rem 1rem 0.75rem 2.75rem", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "1rem", color: "white", outline: "none", boxSizing: "border-box" }}
              />
            </div>

            {/* Stats */}
            <div style={{ display: "flex", gap: "1rem", marginBottom: "1.25rem" }}>
              <div style={{ padding: "0.75rem 1.25rem", background: "rgba(167,139,250,0.08)", border: "1px solid rgba(167,139,250,0.2)", borderRadius: "1rem", color: "#a78bfa", fontWeight: 700, fontSize: "0.9rem" }}>
                <Users size={14} style={{ display: "inline", marginRight: "0.4rem" }} />
                {patients.length} Total Patients
              </div>
            </div>

            {loading ? (
              <div style={{ display: "flex", justifyContent: "center", padding: "3rem" }}>
                <Loader2 size={32} className="animate-spin" style={{ color: "#a78bfa" }} />
              </div>
            ) : filtered.length === 0 ? (
              <div style={{ ...card, textAlign: "center", padding: "3rem" }}>
                <Users size={40} style={{ margin: "0 auto 1rem", opacity: 0.2, color: "white" }} />
                <p style={{ color: "#64748b" }}>No patients found</p>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                {filtered.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => openPatient(p)}
                    style={{
                      ...card, width: "100%", textAlign: "left", cursor: "pointer",
                      border: selected?.id === p.id ? "1px solid rgba(167,139,250,0.5)" : "1px solid rgba(255,255,255,0.07)",
                      background: selected?.id === p.id ? "rgba(167,139,250,0.08)" : "rgba(17,24,39,0.8)",
                      display: "flex", alignItems: "center", justifyContent: "space-between", gap: "1rem",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                      <div style={{ width: "44px", height: "44px", borderRadius: "0.75rem", background: "rgba(167,139,250,0.1)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.1rem", flexShrink: 0 }}>
                        {p.avatar ? <img src={p.avatar} style={{ width: "100%", height: "100%", borderRadius: "0.75rem", objectFit: "cover" }} alt="" /> : "👤"}
                      </div>
                      <div>
                        <p style={{ color: "white", fontWeight: 700, fontSize: "0.95rem", marginBottom: "0.2rem" }}>{p.name}</p>
                        <p style={{ color: "#64748b", fontSize: "0.78rem" }}>{p.phone || p.email || "No contact"}</p>
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                      <div style={{ textAlign: "right" }}>
                        <p style={{ color: "#a78bfa", fontWeight: 700, fontSize: "0.85rem" }}>{p.appointmentCount} visits</p>
                        {p.lastVisit && <p style={{ color: "#64748b", fontSize: "0.75rem" }}>{new Date(p.lastVisit).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</p>}
                      </div>
                      <ChevronRight size={16} style={{ color: "#475569" }} />
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Patient Detail Panel */}
          {selected && (
            <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
              {/* Patient Info */}
              <div style={card}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1.25rem" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                    <div style={{ width: "56px", height: "56px", borderRadius: "1rem", background: "rgba(167,139,250,0.1)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.5rem" }}>👤</div>
                    <div>
                      <h2 style={{ color: "white", fontWeight: 800, fontSize: "1.15rem" }}>{selected.name}</h2>
                      <p style={{ color: "#64748b", fontSize: "0.82rem" }}>{selected.email || "—"} · {selected.phone || "—"}</p>
                    </div>
                  </div>
                  <button onClick={() => { setSelected(null); setPatientRecords(null); }} style={{ background: "none", border: "none", color: "#64748b", cursor: "pointer", fontSize: "1.2rem" }}>✕</button>
                </div>

                {selected.profile && (
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                    {[
                      ["Gender", selected.profile.gender || "—"],
                      ["Blood Group", selected.profile.bloodGroup || "—"],
                      ["DOB", selected.profile.dateOfBirth ? new Date(selected.profile.dateOfBirth).toLocaleDateString("en-IN") : "—"],
                      ["Emergency", selected.profile.emergencyContact || "—"],
                    ].map(([label, val]) => (
                      <div key={label} style={{ padding: "0.75rem", background: "rgba(255,255,255,0.03)", borderRadius: "0.75rem" }}>
                        <p style={{ color: "#64748b", fontSize: "0.72rem", fontWeight: 600, marginBottom: "0.2rem" }}>{label}</p>
                        <p style={{ color: "white", fontSize: "0.88rem", fontWeight: 600 }}>{val}</p>
                      </div>
                    ))}
                  </div>
                )}

                {selected.profile?.allergies && (Array.isArray(selected.profile.allergies) ? selected.profile.allergies : []).length > 0 && (
                  <div style={{ marginTop: "0.75rem" }}>
                    <p style={{ color: "#64748b", fontSize: "0.75rem", fontWeight: 600, marginBottom: "0.4rem" }}>Allergies</p>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
                      {(Array.isArray(selected.profile.allergies) ? selected.profile.allergies : []).map((a: string) => (
                        <span key={a} style={{ padding: "0.2rem 0.6rem", background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: "999px", color: "#ef4444", fontSize: "0.75rem", fontWeight: 600 }}>{a}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Appointment History */}
              <div style={card}>
                <h3 style={{ color: "white", fontWeight: 700, marginBottom: "1rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <Calendar size={16} style={{ color: "#29a3f5" }} /> Appointment History ({selected.appointmentCount})
                </h3>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem", maxHeight: "240px", overflowY: "auto" }}>
                  {selected.appointments?.map((a: any) => (
                    <div key={a.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0.75rem 1rem", background: "rgba(255,255,255,0.03)", borderRadius: "0.75rem" }}>
                      <div>
                        <p style={{ color: "white", fontSize: "0.85rem", fontWeight: 600 }}>
                          {a.date ? new Date(a.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—"} at {a.time || "—"}
                        </p>
                        {a.symptoms && <p style={{ color: "#64748b", fontSize: "0.78rem", marginTop: "0.1rem" }}>{a.symptoms.slice(0, 50)}{a.symptoms.length > 50 ? "…" : ""}</p>}
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                        <span style={{ padding: "0.2rem 0.6rem", borderRadius: "0.5rem", fontSize: "0.7rem", fontWeight: 700, background: a.status === "COMPLETED" ? "rgba(52,211,153,0.1)" : "rgba(245,158,11,0.1)", color: a.status === "COMPLETED" ? "#34d399" : "#f59e0b" }}>{a.status}</span>
                        {a.medicalRecordId && (
                          <Link href={`/dashboard/patient/vault/${a.medicalRecordId}`} style={{ padding: "0.2rem 0.6rem", background: "rgba(167,139,250,0.1)", color: "#a78bfa", borderRadius: "0.5rem", fontSize: "0.7rem", fontWeight: 700, textDecoration: "none" }}>Record</Link>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Medical Records */}
              <div style={card}>
                <h3 style={{ color: "white", fontWeight: 700, marginBottom: "1rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <FileText size={16} style={{ color: "#a78bfa" }} /> Medical Records
                </h3>
                {loadingRecords ? (
                  <div style={{ display: "flex", justifyContent: "center", padding: "2rem" }}><Loader2 size={24} className="animate-spin" style={{ color: "#a78bfa" }} /></div>
                ) : !patientRecords?.records?.length ? (
                  <p style={{ color: "#64748b", fontSize: "0.9rem", textAlign: "center", padding: "1.5rem" }}>No medical records created yet for this patient.</p>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
                    {patientRecords.records.map((r: any) => (
                      <div key={r.id} style={{ padding: "0.85rem 1rem", background: "rgba(255,255,255,0.03)", borderRadius: "0.75rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <div>
                          <p style={{ color: "white", fontWeight: 700, fontSize: "0.88rem" }}>{r.diagnosis}</p>
                          <p style={{ color: "#64748b", fontSize: "0.76rem" }}>{new Date(r.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</p>
                        </div>
                        <Link href={`/dashboard/patient/vault/${r.id}`} style={{ padding: "0.3rem 0.75rem", background: "rgba(167,139,250,0.1)", color: "#a78bfa", borderRadius: "0.6rem", fontSize: "0.78rem", fontWeight: 700, textDecoration: "none" }}>View</Link>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
