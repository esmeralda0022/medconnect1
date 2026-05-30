"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  User, 
  Settings, 
  Shield, 
  ArrowLeft, 
  Loader2, 
  AlertCircle,
  Heart,
  Droplet
} from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
const GENDERS = ["MALE", "FEMALE", "OTHER"];

export default function PatientProfilePage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form State
  const [dob, setDob] = useState("");
  const [gender, setGender] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  const [emergencyContact, setEmergencyContact] = useState("");
  const [allergies, setAllergies] = useState<string[]>([]);
  const [chronicConditions, setChronicConditions] = useState<string[]>([]);

  // Temp item for lists
  const [newAllergy, setNewAllergy] = useState("");
  const [newCondition, setNewCondition] = useState("");

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const response = await fetch("/api/patient/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          dob,
          gender,
          bloodGroup,
          emergencyContact,
          allergies,
          chronicConditions,
        }),
      });

      if (!response.ok) throw new Error("Failed to update profile");
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  const addItem = (list: string[], setList: (l: string[]) => void, item: string, setItem: (i: string) => void) => {
    if (!item.trim()) return;
    if (!list.includes(item.trim())) {
      setList([...list, item.trim()]);
    }
    setItem("");
  };

  const removeItem = (list: string[], setList: (l: string[]) => void, item: string) => {
    setList(list.filter(i => i !== item));
  };

  return (
    <div style={{ padding: "2rem", maxWidth: "800px", margin: "0 auto" }}>
      <div style={{ marginBottom: "2.5rem" }}>
        <Link 
          href="/dashboard/patient" 
          style={{ 
            display: "inline-flex", alignItems: "center", gap: "0.5rem", 
            color: "#64748b", textDecoration: "none", fontSize: "0.9rem", 
            marginBottom: "1rem", fontWeight: 600
          }}
        >
          <ArrowLeft size={16} /> Back to Dashboard
        </Link>
        <h1 style={{ fontSize: "2rem", fontWeight: 800, color: "white" }}>
          Edit your <span className="gradient-text">Profile</span>
        </h1>
        <p style={{ color: "#94a3b8", marginTop: "0.25rem" }}>
          This information helps doctors provide better care.
        </p>
      </div>

      <form onSubmit={handleUpdateProfile} style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
        {/* Personal Basics */}
        <section className="card" style={{ padding: "2rem" }}>
          <h3 style={{ fontSize: "1.1rem", fontWeight: 700, color: "white", marginBottom: "1.5rem", display: "flex", alignItems: "center", gap: "0.6rem" }}>
            <User size={20} style={{ color: "#29a3f5" }} /> Personal Basics
          </h3>
          
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              <label style={{ fontSize: "0.85rem", fontWeight: 600, color: "#64748b" }}>Date of Birth</label>
              <input type="date" value={dob} onChange={(e) => setDob(e.target.value)} className="form-input" />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              <label style={{ fontSize: "0.85rem", fontWeight: 600, color: "#64748b" }}>Gender</label>
              <select value={gender} onChange={(e) => setGender(e.target.value)} className="form-input">
                <option value="">Select Gender</option>
                {GENDERS.map(g => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem", marginTop: "1.5rem" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              <label style={{ fontSize: "0.85rem", fontWeight: 600, color: "#64748b" }}>Blood Group</label>
              <select value={bloodGroup} onChange={(e) => setBloodGroup(e.target.value)} className="form-input">
                <option value="">Select Blood Group</option>
                {BLOOD_GROUPS.map(bg => <option key={bg} value={bg}>{bg}</option>)}
              </select>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              <label style={{ fontSize: "0.85rem", fontWeight: 600, color: "#64748b" }}>Emergency Contact</label>
              <input type="tel" value={emergencyContact} onChange={(e) => setEmergencyContact(e.target.value)} placeholder="+91 ..." className="form-input" />
            </div>
          </div>
        </section>

        {/* Medical History */}
        <section className="card" style={{ padding: "2rem" }}>
          <h3 style={{ fontSize: "1.1rem", fontWeight: 700, color: "white", marginBottom: "1.5rem", display: "flex", alignItems: "center", gap: "0.6rem" }}>
            <Shield size={20} style={{ color: "#34d399" }} /> Medical History
          </h3>

          <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
             {/* Allergies */}
             <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                <label style={{ fontSize: "0.85rem", fontWeight: 600, color: "#64748b" }}>Allergies</label>
                <div style={{ display: "flex", gap: "0.5rem" }}>
                  <input value={newAllergy} onChange={(e) => setNewAllergy(e.target.value)} placeholder="e.g. Peanuts, Penicillin" className="form-input" onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addItem(allergies, setAllergies, newAllergy, setNewAllergy))} />
                  <button type="button" onClick={() => addItem(allergies, setAllergies, newAllergy, setNewAllergy)} className="btn-ghost" style={{ padding: "0.75rem" }}>Add</button>
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                  {allergies.map(a => (
                    <span key={a} style={{ display: "flex", alignItems: "center", gap: "0.4rem", padding: "0.3rem 0.8rem", background: "rgba(52, 211, 153, 0.1)", border: "1px solid rgba(52, 211, 153, 0.2)", borderRadius: "999px", fontSize: "0.8rem", color: "#34d399" }}>
                      {a} <button type="button" onClick={() => removeItem(allergies, setAllergies, a)} style={{ background: "none", border: "none", color: "#34d399", cursor: "pointer", fontSize: "1rem", lineHeight: 1 }}>×</button>
                    </span>
                  ))}
                </div>
             </div>

             {/* Chronic Conditions */}
             <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                <label style={{ fontSize: "0.85rem", fontWeight: 600, color: "#64748b" }}>Chronic Conditions</label>
                <div style={{ display: "flex", gap: "0.5rem" }}>
                  <input value={newCondition} onChange={(e) => setNewCondition(e.target.value)} placeholder="e.g. Diabetes, Asthma" className="form-input" onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addItem(chronicConditions, setChronicConditions, newCondition, setNewCondition))} />
                  <button type="button" onClick={() => addItem(chronicConditions, setChronicConditions, newCondition, setNewCondition)} className="btn-ghost" style={{ padding: "0.75rem" }}>Add</button>
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                  {chronicConditions.map(c => (
                    <span key={c} style={{ display: "flex", alignItems: "center", gap: "0.4rem", padding: "0.3rem 0.8rem", background: "rgba(245, 158, 11, 0.1)", border: "1px solid rgba(245, 158, 11, 0.2)", borderRadius: "999px", fontSize: "0.8rem", color: "#f59e0b" }}>
                      {c} <button type="button" onClick={() => removeItem(chronicConditions, setChronicConditions, c)} style={{ background: "none", border: "none", color: "#f59e0b", cursor: "pointer", fontSize: "1rem", lineHeight: 1 }}>×</button>
                    </span>
                  ))}
                </div>
             </div>
          </div>
        </section>

        <div style={{ display: "flex", gap: "1rem", alignItems: "center", justifyContent: "flex-end" }}>
           {success && (
             <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ color: "#22c55e", fontSize: "0.9rem", fontWeight: 600, display: "flex", alignItems: "center", gap: "0.4rem" }}>
               Profile updated successfully!
             </motion.span>
           )}
           <button type="submit" disabled={isLoading} className="btn-primary">
             {isLoading ? <Loader2 className="animate-spin" size={18} /> : "Save Changes"}
           </button>
        </div>

        {error && <p style={{ color: "#ef4444", textAlign: "center", fontSize: "0.85rem" }}>{error}</p>}
      </form>

      <style jsx>{`
        .form-input {
          width: 100%;
          padding: 0.75rem 1rem;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 0.75rem;
          color: white;
          outline: none;
          transition: all 0.2s;
        }
        .form-input:focus {
          border-color: #29a3f5;
          background: rgba(255,255,255,0.06);
        }
        select.form-input {
          appearance: none;
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2364748b' stroke-width='2'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E");
          background-repeat: no-repeat;
          background-position: right 1rem center;
          background-size: 1.25rem;
        }
      `}</style>
    </div>
  );
}
