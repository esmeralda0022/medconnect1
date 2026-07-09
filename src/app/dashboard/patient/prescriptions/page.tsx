"use client";

import { useState, useEffect } from "react";
import { ArrowLeft, Plus, Upload, FileText, Loader2, Trash2, Pill, X, Check } from "lucide-react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

const card = {
  padding: "2rem",
  background: "rgba(17,24,39,0.8)",
  border: "1px solid rgba(255,255,255,0.07)",
  borderRadius: "1.5rem",
};

export default function PrescriptionsPage() {
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form state
  const [diagnosis, setDiagnosis] = useState("");
  const [symptoms, setSymptoms] = useState("");
  const [instructions, setInstructions] = useState("");
  const [doctorName, setDoctorName] = useState("");
  const [visitDate, setVisitDate] = useState("");
  const [medications, setMedications] = useState<{ name: string; dosage: string; frequency: string; duration: string }[]>([
    { name: "", dosage: "", frequency: "", duration: "" },
  ]);

  useEffect(() => {
    fetch("/api/prescriptions")
      .then((r) => r.json())
      .then((d) => setPrescriptions(d.data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const addMedRow = () => setMedications([...medications, { name: "", dosage: "", frequency: "", duration: "" }]);
  const removeMedRow = (i: number) => setMedications(medications.filter((_, idx) => idx !== i));
  const updateMed = (i: number, field: string, val: string) =>
    setMedications(medications.map((m, idx) => (idx === i ? { ...m, [field]: val } : m)));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!diagnosis.trim()) { setError("Title / Diagnosis is required"); return; }
    setSaving(true); setError(null);

    const res = await fetch("/api/prescriptions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        diagnosis,
        symptoms,
        instructions,
        doctorName,
        visitDate,
        medications: medications.filter((m) => m.name.trim()),
      }),
    });

    if (res.ok) {
      const created = await res.json();
      setPrescriptions([created.data, ...prescriptions]);
      setSuccess(true);
      setTimeout(() => { setSuccess(false); setShowForm(false); }, 1500);
      setDiagnosis(""); setSymptoms(""); setInstructions(""); setDoctorName(""); setVisitDate("");
      setMedications([{ name: "", dosage: "", frequency: "", duration: "" }]);
    } else {
      const d = await res.json();
      setError(d.error || "Upload failed");
    }
    setSaving(false);
  };

  const inp: React.CSSProperties = {
    width: "100%", padding: "0.7rem 1rem",
    background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: "0.75rem", color: "white", outline: "none", fontSize: "0.9rem",
  };

  return (
    <div style={{ minHeight: "100vh", background: "#0a0f1e", padding: "2rem" }}>
      <div style={{ maxWidth: "900px", margin: "0 auto" }}>
        {/* Header */}
        <Link href="/dashboard/patient" style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", color: "#64748b", textDecoration: "none", fontSize: "0.85rem", marginBottom: "1.5rem" }}>
          <ArrowLeft size={15} /> Back to Dashboard
        </Link>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem", flexWrap: "wrap", gap: "1rem" }}>
          <div>
            <h1 style={{ fontSize: "1.8rem", fontWeight: 800, color: "white" }}>My Prescriptions</h1>
            <p style={{ color: "#94a3b8", marginTop: "0.25rem" }}>Upload and manage your prescriptions & medical records</p>
          </div>
          <button
            onClick={() => setShowForm(true)}
            style={{ display: "flex", alignItems: "center", gap: "0.5rem", padding: "0.7rem 1.4rem", background: "linear-gradient(135deg,#29a3f5,#1068b1)", color: "white", border: "none", borderRadius: "999px", fontWeight: 700, cursor: "pointer", fontSize: "0.9rem" }}
          >
            <Upload size={16} /> Upload Prescription
          </button>
        </div>

        {/* Upload Modal */}
        <AnimatePresence>
          {showForm && (
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", padding: "1.5rem" }}
            >
              <motion.div
                initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }}
                style={{ background: "#111827", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "1.5rem", padding: "2rem", width: "100%", maxWidth: "660px", maxHeight: "90vh", overflowY: "auto" }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
                  <h2 style={{ color: "white", fontWeight: 800, fontSize: "1.25rem" }}>Upload Prescription</h2>
                  <button onClick={() => setShowForm(false)} style={{ background: "none", border: "none", color: "#64748b", cursor: "pointer" }}><X size={20} /></button>
                </div>
                <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                    <div>
                      <label style={{ fontSize: "0.8rem", color: "#64748b", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>Diagnosis / Title *</label>
                      <input value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)} placeholder="e.g. Hypertension" style={inp} required />
                    </div>
                    <div>
                      <label style={{ fontSize: "0.8rem", color: "#64748b", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>Doctor Name</label>
                      <input value={doctorName} onChange={(e) => setDoctorName(e.target.value)} placeholder="Dr. Sharma" style={inp} />
                    </div>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                    <div>
                      <label style={{ fontSize: "0.8rem", color: "#64748b", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>Visit Date</label>
                      <input type="date" value={visitDate} onChange={(e) => setVisitDate(e.target.value)} style={inp} />
                    </div>
                    <div>
                      <label style={{ fontSize: "0.8rem", color: "#64748b", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>Symptoms</label>
                      <input value={symptoms} onChange={(e) => setSymptoms(e.target.value)} placeholder="Headache, fever…" style={inp} />
                    </div>
                  </div>
                  <div>
                    <label style={{ fontSize: "0.8rem", color: "#64748b", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>Instructions</label>
                    <textarea value={instructions} onChange={(e) => setInstructions(e.target.value)} placeholder="Take with food, avoid alcohol…" rows={2} style={{ ...inp, resize: "vertical" }} />
                  </div>

                  {/* Medications */}
                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
                      <label style={{ fontSize: "0.85rem", color: "white", fontWeight: 700 }}>Medications</label>
                      <button type="button" onClick={addMedRow} style={{ display: "flex", alignItems: "center", gap: "0.3rem", background: "rgba(41,163,245,0.1)", color: "#29a3f5", border: "1px solid rgba(41,163,245,0.2)", borderRadius: "0.5rem", padding: "0.3rem 0.75rem", cursor: "pointer", fontSize: "0.8rem", fontWeight: 600 }}>
                        <Plus size={13} /> Add
                      </button>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
                      {medications.map((med, i) => (
                        <div key={i} style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr auto", gap: "0.5rem", alignItems: "center" }}>
                          <input value={med.name} onChange={(e) => updateMed(i, "name", e.target.value)} placeholder="Medicine name" style={{ ...inp, fontSize: "0.82rem" }} />
                          <input value={med.dosage} onChange={(e) => updateMed(i, "dosage", e.target.value)} placeholder="Dosage" style={{ ...inp, fontSize: "0.82rem" }} />
                          <input value={med.frequency} onChange={(e) => updateMed(i, "frequency", e.target.value)} placeholder="Twice daily" style={{ ...inp, fontSize: "0.82rem" }} />
                          <input value={med.duration} onChange={(e) => updateMed(i, "duration", e.target.value)} placeholder="7 days" style={{ ...inp, fontSize: "0.82rem" }} />
                          {medications.length > 1 && (
                            <button type="button" onClick={() => removeMedRow(i)} style={{ background: "rgba(239,68,68,0.1)", border: "none", color: "#ef4444", borderRadius: "0.5rem", padding: "0.45rem", cursor: "pointer" }}>
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {error && <p style={{ color: "#ef4444", fontSize: "0.85rem", textAlign: "center" }}>{error}</p>}
                  {success && <p style={{ color: "#34d399", fontSize: "0.85rem", textAlign: "center", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.4rem" }}><Check size={16} /> Saved successfully!</p>}

                  <div style={{ display: "flex", gap: "0.75rem", marginTop: "0.5rem" }}>
                    <button type="button" onClick={() => setShowForm(false)} style={{ flex: 1, padding: "0.8rem", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "0.75rem", color: "white", cursor: "pointer", fontWeight: 600 }}>Cancel</button>
                    <button type="submit" disabled={saving} style={{ flex: 2, padding: "0.8rem", background: "linear-gradient(135deg,#29a3f5,#1068b1)", border: "none", borderRadius: "0.75rem", color: "white", fontWeight: 700, cursor: saving ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem" }}>
                      {saving ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />} Save Prescription
                    </button>
                  </div>
                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* List */}
        {loading ? (
          <div style={{ display: "flex", justifyContent: "center", padding: "4rem" }}>
            <Loader2 size={36} className="animate-spin" style={{ color: "#29a3f5" }} />
          </div>
        ) : prescriptions.length === 0 ? (
          <div style={{ ...card, textAlign: "center", padding: "4rem" }}>
            <FileText size={48} style={{ margin: "0 auto 1rem", opacity: 0.2, color: "white" }} />
            <h3 style={{ color: "white", fontWeight: 700, marginBottom: "0.5rem" }}>No prescriptions yet</h3>
            <p style={{ color: "#64748b", fontSize: "0.9rem", marginBottom: "1.5rem" }}>Upload prescriptions from your doctor visits to keep them safe in one place.</p>
            <button onClick={() => setShowForm(true)} style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", padding: "0.7rem 1.4rem", background: "rgba(41,163,245,0.15)", color: "#29a3f5", border: "1px solid rgba(41,163,245,0.3)", borderRadius: "999px", fontWeight: 700, cursor: "pointer" }}>
              <Upload size={16} /> Upload your first prescription
            </button>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            {prescriptions.map((p) => {
              const meds = Array.isArray(p.medications) ? p.medications : [];
              return (
                <motion.div key={p.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  style={{ ...card, padding: "1.5rem" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1rem", flexWrap: "wrap", gap: "0.5rem" }}>
                    <div>
                      <h3 style={{ color: "white", fontWeight: 700, fontSize: "1rem", marginBottom: "0.2rem" }}>{p.diagnosis}</h3>
                      <p style={{ color: "#64748b", fontSize: "0.8rem" }}>
                        {p.doctor?.user?.name ? `Dr. ${p.doctor.user.name}` : "External / Self-uploaded"} · {new Date(p.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                      </p>
                    </div>
                    <span style={{ padding: "0.25rem 0.7rem", borderRadius: "999px", fontSize: "0.7rem", fontWeight: 700, background: p.isSigned ? "rgba(52,211,153,0.1)" : "rgba(245,158,11,0.1)", color: p.isSigned ? "#34d399" : "#f59e0b", border: `1px solid ${p.isSigned ? "rgba(52,211,153,0.2)" : "rgba(245,158,11,0.2)"}` }}>
                      {p.isSigned ? "Doctor Signed" : "Self Uploaded"}
                    </span>
                  </div>
                  {p.symptoms && <p style={{ color: "#94a3b8", fontSize: "0.85rem", marginBottom: "0.75rem" }}>Symptoms: {p.symptoms}</p>}
                  {meds.length > 0 && (
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                      {meds.map((m: any, i: number) => (
                        <span key={i} style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem", padding: "0.3rem 0.75rem", background: "rgba(167,139,250,0.08)", border: "1px solid rgba(167,139,250,0.2)", borderRadius: "999px", color: "#a78bfa", fontSize: "0.78rem", fontWeight: 600 }}>
                          <Pill size={11} /> {m.name} {m.dosage && `· ${m.dosage}`}
                        </span>
                      ))}
                    </div>
                  )}
                  {p.instructions && <p style={{ color: "#64748b", fontSize: "0.8rem", marginTop: "0.75rem", fontStyle: "italic" }}>{p.instructions}</p>}
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
