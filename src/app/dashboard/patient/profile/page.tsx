"use client";
/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars */

import { useState, useEffect } from "react";
import { ArrowLeft, User, Shield, Loader2, Check } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
const GENDERS = ["MALE", "FEMALE", "OTHER"];

const inp: React.CSSProperties = {
  width: "100%", padding: "0.75rem 1rem",
  background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)",
  borderRadius: "0.75rem", color: "white", outline: "none",
};

export default function PatientProfilePage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [name, setName]                 = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword]   = useState("");

  const [dob, setDob]                   = useState("");
  const [gender, setGender]             = useState("");
  const [bloodGroup, setBloodGroup]     = useState("");
  const [emergencyContact, setEmergencyContact] = useState("");
  const [allergies, setAllergies]       = useState<string[]>([]);
  const [medicalHistory, setMedicalHistory] = useState<string[]>([]);
  const [newAllergy, setNewAllergy]     = useState("");
  const [newCondition, setNewCondition] = useState("");

  // Load existing profile on mount
  useEffect(() => {
    fetch("/api/user/profile")
      .then((r) => r.json())
      .then((d) => {
        if (d.data?.name) setName(d.data.name);
        const p = d.data?.patientProfile;
        if (p) {
          setDob(p.dateOfBirth ? new Date(p.dateOfBirth).toISOString().split("T")[0] : "");
          setGender(p.gender || "");
          setBloodGroup(p.bloodGroup || "");
          setEmergencyContact(p.emergencyContact || "");
          setAllergies(Array.isArray(p.allergies) ? p.allergies : []);
          setMedicalHistory(Array.isArray(p.medicalHistory) ? p.medicalHistory : []);
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const addItem = (list: string[], setList: (l: string[]) => void, item: string, setItem: (i: string) => void) => {
    if (!item.trim() || list.includes(item.trim())) return;
    setList([...list, item.trim()]); setItem("");
  };
  const removeItem = (list: string[], setList: (l: string[]) => void, item: string) => setList(list.filter((i) => i !== item));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true); setError(null); setSuccess(false);
    try {
      if (name || newPassword) {
        const userRes = await fetch("/api/user/profile", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, currentPassword, newPassword: newPassword || undefined })
        });
        if (!userRes.ok) throw new Error((await userRes.json()).error || "Failed to update account details");
      }

      const res = await fetch("/api/patient/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dateOfBirth: dob || null, gender: gender || null, bloodGroup: bloodGroup || null, emergencyContact: emergencyContact || null, allergies, medicalHistory }),
      });
      if (!res.ok) throw new Error((await res.json()).error || "Failed to save health profile");
      
      setSuccess(true);
      setCurrentPassword("");
      setNewPassword("");
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh", background: "#0a0f1e" }}>
      <Loader2 size={36} className="animate-spin" style={{ color: "#29a3f5" }} />
    </div>
  );

  return (
    <div style={{ minHeight: "100vh", background: "#0a0f1e", padding: "2rem" }}>
      <div style={{ maxWidth: "800px", margin: "0 auto" }}>
        <Link href="/dashboard/patient" style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", color: "#64748b", textDecoration: "none", fontSize: "0.9rem", marginBottom: "1.5rem" }}>
          <ArrowLeft size={16} /> Back to Dashboard
        </Link>
        <h1 style={{ fontSize: "1.8rem", fontWeight: 800, color: "white", marginBottom: "0.25rem" }}>Edit your Profile</h1>
        <p style={{ color: "#94a3b8", marginBottom: "2rem" }}>This information helps doctors provide better care.</p>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
          {/* Personal Basics */}
          <section style={{ padding: "2rem", background: "rgba(17,24,39,0.8)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "1.5rem" }}>
            <h3 style={{ color: "white", fontWeight: 700, marginBottom: "1.5rem", display: "flex", alignItems: "center", gap: "0.6rem" }}>
              <User size={18} style={{ color: "#29a3f5" }} /> Personal Basics
            </h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.25rem", marginBottom: "1.25rem" }}>
              <div style={{ gridColumn: "1 / -1" }}>
                <label style={{ fontSize: "0.8rem", color: "#64748b", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>Full Name</label>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your Name" style={inp} required />
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.25rem" }}>
              <div>
                <label style={{ fontSize: "0.8rem", color: "#64748b", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>Date of Birth</label>
                <input type="date" value={dob} onChange={(e) => setDob(e.target.value)} style={inp} />
              </div>
              <div>
                <label style={{ fontSize: "0.8rem", color: "#64748b", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>Gender</label>
                <select value={gender} onChange={(e) => setGender(e.target.value)} style={{ ...inp, appearance: "none" as any }}>
                  <option value="">Select Gender</option>
                  {GENDERS.map((g) => <option key={g} value={g}>{g}</option>)}
                </select>
              </div>
              <div>
                <label style={{ fontSize: "0.8rem", color: "#64748b", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>Blood Group</label>
                <select value={bloodGroup} onChange={(e) => setBloodGroup(e.target.value)} style={{ ...inp, appearance: "none" as any }}>
                  <option value="">Select Blood Group</option>
                  {BLOOD_GROUPS.map((bg) => <option key={bg} value={bg}>{bg}</option>)}
                </select>
              </div>
              <div>
                <label style={{ fontSize: "0.8rem", color: "#64748b", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>Emergency Contact</label>
                <input type="tel" value={emergencyContact} onChange={(e) => setEmergencyContact(e.target.value)} placeholder="+91 XXXXX XXXXX" style={inp} />
              </div>
            </div>
          </section>

          {/* Medical History */}
          <section style={{ padding: "2rem", background: "rgba(17,24,39,0.8)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "1.5rem" }}>
            <h3 style={{ color: "white", fontWeight: 700, marginBottom: "1.5rem", display: "flex", alignItems: "center", gap: "0.6rem" }}>
              <Shield size={18} style={{ color: "#34d399" }} /> Medical History
            </h3>
            {/* Allergies */}
            <div style={{ marginBottom: "1.5rem" }}>
              <label style={{ fontSize: "0.8rem", color: "#64748b", fontWeight: 600, display: "block", marginBottom: "0.5rem" }}>Allergies</label>
              <div style={{ display: "flex", gap: "0.5rem", marginBottom: "0.5rem" }}>
                <input value={newAllergy} onChange={(e) => setNewAllergy(e.target.value)} placeholder="e.g. Penicillin" style={{ ...inp, flex: 1 }}
                  onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addItem(allergies, setAllergies, newAllergy, setNewAllergy))} />
                <button type="button" onClick={() => addItem(allergies, setAllergies, newAllergy, setNewAllergy)} style={{ padding: "0.75rem 1.25rem", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "0.75rem", color: "white", cursor: "pointer", fontWeight: 600, whiteSpace: "nowrap" }}>Add</button>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                {allergies.map((a) => (
                  <span key={a} style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", padding: "0.3rem 0.8rem", background: "rgba(52,211,153,0.1)", border: "1px solid rgba(52,211,153,0.2)", borderRadius: "999px", color: "#34d399", fontSize: "0.8rem" }}>
                    {a} <button type="button" onClick={() => removeItem(allergies, setAllergies, a)} style={{ background: "none", border: "none", color: "#34d399", cursor: "pointer", lineHeight: 1 }}>×</button>
                  </span>
                ))}
              </div>
            </div>
            {/* Chronic Conditions */}
            <div>
              <label style={{ fontSize: "0.8rem", color: "#64748b", fontWeight: 600, display: "block", marginBottom: "0.5rem" }}>Chronic Conditions / Medical History</label>
              <div style={{ display: "flex", gap: "0.5rem", marginBottom: "0.5rem" }}>
                <input value={newCondition} onChange={(e) => setNewCondition(e.target.value)} placeholder="e.g. Diabetes, Asthma" style={{ ...inp, flex: 1 }}
                  onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addItem(medicalHistory, setMedicalHistory, newCondition, setNewCondition))} />
                <button type="button" onClick={() => addItem(medicalHistory, setMedicalHistory, newCondition, setNewCondition)} style={{ padding: "0.75rem 1.25rem", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "0.75rem", color: "white", cursor: "pointer", fontWeight: 600, whiteSpace: "nowrap" }}>Add</button>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                {medicalHistory.map((c) => (
                  <span key={c} style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", padding: "0.3rem 0.8rem", background: "rgba(245,158,11,0.1)", border: "1px solid rgba(245,158,11,0.2)", borderRadius: "999px", color: "#f59e0b", fontSize: "0.8rem" }}>
                    {c} <button type="button" onClick={() => removeItem(medicalHistory, setMedicalHistory, c)} style={{ background: "none", border: "none", color: "#f59e0b", cursor: "pointer", lineHeight: 1 }}>×</button>
                  </span>
                ))}
              </div>
            </div>
          </section>

          {/* Security */}
          <section style={{ padding: "2rem", background: "rgba(17,24,39,0.8)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "1.5rem" }}>
            <h3 style={{ color: "white", fontWeight: 700, marginBottom: "1.5rem", display: "flex", alignItems: "center", gap: "0.6rem" }}>
              <Shield size={18} style={{ color: "#ef4444" }} /> Security (Update Password)
            </h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.25rem" }}>
              <div>
                <label style={{ fontSize: "0.8rem", color: "#64748b", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>Current Password</label>
                <input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} placeholder="Leave blank to keep current" style={inp} />
              </div>
              <div>
                <label style={{ fontSize: "0.8rem", color: "#64748b", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>New Password</label>
                <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Minimum 6 characters" style={inp} />
              </div>
            </div>
            {(currentPassword || newPassword) && (!currentPassword || !newPassword) && (
              <p style={{ color: "#f59e0b", fontSize: "0.8rem", marginTop: "1rem" }}>* You must provide both current and new password to update it.</p>
            )}
          </section>

          {/* Save */}
          <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", gap: "1rem" }}>
            {success && (
              <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ color: "#34d399", fontSize: "0.9rem", fontWeight: 600, display: "flex", alignItems: "center", gap: "0.4rem" }}>
                <Check size={16} /> Profile saved!
              </motion.span>
            )}
            {error && <span style={{ color: "#ef4444", fontSize: "0.85rem" }}>{error}</span>}
            <button type="submit" disabled={saving || ((currentPassword.length > 0) !== (newPassword.length > 0))} style={{ padding: "0.75rem 2rem", background: "linear-gradient(135deg,#29a3f5,#1068b1)", border: "none", borderRadius: "999px", color: "white", fontWeight: 700, cursor: saving ? "not-allowed" : "pointer", display: "flex", alignItems: "center", gap: "0.5rem" }}>
              {saving ? <Loader2 size={16} className="animate-spin" /> : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
