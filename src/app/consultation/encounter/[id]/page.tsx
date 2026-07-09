"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Plus, Trash2, Loader2, Check, Save, User, Activity } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";

const inp: React.CSSProperties = {
  width: "100%", padding: "0.7rem 1rem",
  background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)",
  borderRadius: "0.75rem", color: "white", outline: "none", fontSize: "0.9rem",
};

export default function EncounterPage() {
  const params = useParams();
  const router = useRouter();
  const appointmentId = params.id as string;

  const [appointment, setAppointment] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Vitals
  const [bp, setBp]         = useState("");
  const [pulse, setPulse]   = useState("");
  const [weight, setWeight] = useState("");
  const [temp, setTemp]     = useState("");
  const [spo2, setSpo2]     = useState("");

  // Clinical
  const [symptoms, setSymptoms]       = useState("");
  const [diagnosis, setDiagnosis]     = useState("");
  const [instructions, setInstructions] = useState("");
  const [followUpDate, setFollowUpDate] = useState("");

  // Medications
  const [medications, setMedications] = useState([{ name: "", dosage: "", frequency: "", duration: "" }]);

  useEffect(() => {
    fetch(`/api/appointments/${appointmentId}`)
      .then((r) => r.json())
      .then((d) => {
        setAppointment(d.data);
        if (d.data?.symptoms) setSymptoms(d.data.symptoms);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [appointmentId]);

  const addMed = () => setMedications([...medications, { name: "", dosage: "", frequency: "", duration: "" }]);
  const removeMed = (i: number) => setMedications(medications.filter((_, idx) => idx !== i));
  const updateMed = (i: number, field: string, val: string) =>
    setMedications(medications.map((m, idx) => (idx === i ? { ...m, [field]: val } : m)));

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!diagnosis.trim()) { setError("Diagnosis is required"); return; }
    setSaving(true); setError(null);

    const res = await fetch("/api/records/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        appointmentId,
        vitals: { bp, pulse, weight, temp, spo2 },
        diagnosis,
        symptoms,
        medications: medications.filter((m) => m.name.trim()),
        instructions,
        followUpDate: followUpDate || null,
      }),
    });

    if (res.ok) {
      setSaved(true);
      setTimeout(() => router.push("/dashboard/doctor/appointments"), 1500);
    } else {
      setError((await res.json()).error || "Failed to save record");
    }
    setSaving(false);
  };

  if (loading) return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh", background: "#0a0f1e" }}>
      <Loader2 size={36} className="animate-spin" style={{ color: "#a78bfa" }} />
    </div>
  );

  if (!appointment) return (
    <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", minHeight: "100vh", background: "#0a0f1e", color: "white" }}>
      <p>Appointment not found</p>
      <Link href="/dashboard/doctor/appointments" style={{ color: "#a78bfa", marginTop: "1rem" }}>← Back</Link>
    </div>
  );

  return (
    <div style={{ minHeight: "100vh", background: "#0a0f1e", padding: "2rem" }}>
      <div style={{ maxWidth: "860px", margin: "0 auto" }}>
        <Link href="/dashboard/doctor/appointments" style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", color: "#64748b", textDecoration: "none", fontSize: "0.85rem", marginBottom: "1.5rem" }}>
          <ArrowLeft size={15} /> Back to Appointments
        </Link>

        {/* Patient Info Banner */}
        <div style={{ padding: "1.25rem 1.5rem", background: "rgba(167,139,250,0.08)", border: "1px solid rgba(167,139,250,0.2)", borderRadius: "1.25rem", marginBottom: "2rem", display: "flex", alignItems: "center", gap: "1rem" }}>
          <div style={{ width: "48px", height: "48px", borderRadius: "0.75rem", background: "rgba(167,139,250,0.15)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.25rem" }}>👤</div>
          <div>
            <p style={{ color: "white", fontWeight: 700 }}>{appointment.patient?.name || "Patient"}</p>
            <p style={{ color: "#64748b", fontSize: "0.82rem" }}>{appointment.type} · {appointment.slot?.startTime} — Appointment #{appointmentId.slice(-6).toUpperCase()}</p>
          </div>
          {appointment.status === "COMPLETED" && (
            <span style={{ marginLeft: "auto", padding: "0.3rem 0.8rem", background: "rgba(52,211,153,0.1)", color: "#34d399", borderRadius: "999px", fontSize: "0.78rem", fontWeight: 700 }}>Already Completed</span>
          )}
        </div>

        <h1 style={{ fontSize: "1.8rem", fontWeight: 800, color: "white", marginBottom: "2rem" }}>Write Encounter Notes</h1>

        <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: "1.75rem" }}>
          {/* Vitals */}
          <section style={{ padding: "1.75rem", background: "rgba(17,24,39,0.8)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "1.5rem" }}>
            <h3 style={{ color: "white", fontWeight: 700, marginBottom: "1.25rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <Activity size={16} style={{ color: "#29a3f5" }} /> Clinical Vitals
            </h3>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: "1rem" }}>
              {[
                { label: "Blood Pressure", placeholder: "120/80", value: bp, set: setBp },
                { label: "Pulse (bpm)", placeholder: "72", value: pulse, set: setPulse },
                { label: "Weight (kg)", placeholder: "68", value: weight, set: setWeight },
                { label: "Temperature (°F)", placeholder: "98.6", value: temp, set: setTemp },
                { label: "SpO2 (%)", placeholder: "98", value: spo2, set: setSpo2 },
              ].map(({ label, placeholder, value, set }) => (
                <div key={label}>
                  <label style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>{label}</label>
                  <input value={value} onChange={(e) => set(e.target.value)} placeholder={placeholder} style={inp} />
                </div>
              ))}
            </div>
          </section>

          {/* Clinical Notes */}
          <section style={{ padding: "1.75rem", background: "rgba(17,24,39,0.8)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "1.5rem" }}>
            <h3 style={{ color: "white", fontWeight: 700, marginBottom: "1.25rem" }}>Clinical Notes</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div>
                <label style={{ fontSize: "0.8rem", color: "#64748b", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>Symptoms / Chief Complaint</label>
                <textarea value={symptoms} onChange={(e) => setSymptoms(e.target.value)} placeholder="Patient complaints…" rows={2} style={{ ...inp, resize: "vertical" }} />
              </div>
              <div>
                <label style={{ fontSize: "0.8rem", color: "#64748b", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>Diagnosis *</label>
                <textarea value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)} placeholder="Clinical diagnosis…" rows={2} style={{ ...inp, resize: "vertical" }} required />
              </div>
              <div>
                <label style={{ fontSize: "0.8rem", color: "#64748b", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>Instructions for Patient</label>
                <textarea value={instructions} onChange={(e) => setInstructions(e.target.value)} placeholder="Rest for 2 days, take medicines with food…" rows={2} style={{ ...inp, resize: "vertical" }} />
              </div>
              <div>
                <label style={{ fontSize: "0.8rem", color: "#64748b", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>Follow-up Date</label>
                <input type="date" value={followUpDate} onChange={(e) => setFollowUpDate(e.target.value)} style={{ ...inp, maxWidth: "220px" }} />
              </div>
            </div>
          </section>

          {/* Medications */}
          <section style={{ padding: "1.75rem", background: "rgba(17,24,39,0.8)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "1.5rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem" }}>
              <h3 style={{ color: "white", fontWeight: 700 }}>Prescribed Medications</h3>
              <button type="button" onClick={addMed} style={{ display: "flex", alignItems: "center", gap: "0.4rem", padding: "0.4rem 0.9rem", background: "rgba(167,139,250,0.1)", border: "1px solid rgba(167,139,250,0.2)", borderRadius: "0.6rem", color: "#a78bfa", cursor: "pointer", fontWeight: 600, fontSize: "0.82rem" }}>
                <Plus size={13} /> Add
              </button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
              {medications.map((med, i) => (
                <div key={i} style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr auto", gap: "0.6rem", alignItems: "center" }}>
                  <input value={med.name} onChange={(e) => updateMed(i, "name", e.target.value)} placeholder="Medicine name" style={{ ...inp, fontSize: "0.85rem" }} />
                  <input value={med.dosage} onChange={(e) => updateMed(i, "dosage", e.target.value)} placeholder="Dosage" style={{ ...inp, fontSize: "0.85rem" }} />
                  <input value={med.frequency} onChange={(e) => updateMed(i, "frequency", e.target.value)} placeholder="Twice daily" style={{ ...inp, fontSize: "0.85rem" }} />
                  <input value={med.duration} onChange={(e) => updateMed(i, "duration", e.target.value)} placeholder="7 days" style={{ ...inp, fontSize: "0.85rem" }} />
                  {medications.length > 1 && (
                    <button type="button" onClick={() => removeMed(i)} style={{ background: "rgba(239,68,68,0.1)", border: "none", color: "#ef4444", borderRadius: "0.5rem", padding: "0.5rem", cursor: "pointer" }}>
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Submit */}
          {error && <p style={{ color: "#ef4444", textAlign: "center", fontSize: "0.85rem" }}>{error}</p>}
          {saved && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ padding: "1rem", background: "rgba(52,211,153,0.1)", border: "1px solid rgba(52,211,153,0.2)", borderRadius: "1rem", color: "#34d399", textAlign: "center", fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem" }}>
              <Check size={18} /> Record saved! Appointment marked complete. Redirecting…
            </motion.div>
          )}
          <div style={{ display: "flex", gap: "1rem", justifyContent: "flex-end" }}>
            <Link href="/dashboard/doctor/appointments" style={{ padding: "0.8rem 1.5rem", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "0.75rem", color: "white", textDecoration: "none", fontWeight: 600 }}>Cancel</Link>
            <button type="submit" disabled={saving || saved} style={{ padding: "0.8rem 2rem", background: "linear-gradient(135deg,#a78bfa,#7c3aed)", border: "none", borderRadius: "0.75rem", color: "white", fontWeight: 700, cursor: saving ? "not-allowed" : "pointer", display: "flex", alignItems: "center", gap: "0.5rem" }}>
              {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} Save & Complete Appointment
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
