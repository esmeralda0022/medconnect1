"use client";

import { useState, useEffect } from "react";
import { ArrowLeft, User, Shield, Loader2, Check, Stethoscope, MapPin, DollarSign } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";

const inp: React.CSSProperties = {
  width: "100%", padding: "0.75rem 1rem",
  background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)",
  borderRadius: "0.75rem", color: "white", outline: "none",
};

export default function DoctorProfilePage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Core Account Details
  const [name, setName]                 = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword]   = useState("");

  // Doctor Details
  const [specializations, setSpecializations] = useState<string[]>([]);
  const [services, setServices]               = useState<string[]>([]);
  const [keywords, setKeywords]               = useState<string[]>([]);
  const [qualifications, setQualifications]   = useState<string[]>([]);
  const [experience, setExperience]           = useState<number>(0);
  const [about, setAbout]                     = useState("");
  const [gender, setGender]                   = useState("");
  const [languages, setLanguages]             = useState<string[]>(["English"]);
  const [consultationFee, setConsultationFee] = useState<number>(500);
  
  // Location
  const [city, setCity]                       = useState("");
  const [state, setState]                     = useState("");
  const [address, setAddress]                 = useState("");

  const [newSpecialty, setNewSpecialty] = useState("");
  const [newService, setNewService] = useState("");
  const [newKeyword, setNewKeyword] = useState("");
  const [newQualification, setNewQualification] = useState("");
  const [newLanguage, setNewLanguage] = useState("");

  useEffect(() => {
    fetch("/api/user/profile")
      .then((r) => r.json())
      .then((d) => {
        if (d.data?.name) setName(d.data.name);
        const p = d.data?.doctorProfile;
        if (p) {
          setSpecializations(Array.isArray(p.specializations) ? p.specializations : []);
          setServices(Array.isArray(p.services) ? p.services : []);
          setKeywords(Array.isArray(p.keywords) ? p.keywords : []);
          setQualifications(Array.isArray(p.qualifications) ? p.qualifications : []);
          setLanguages(Array.isArray(p.languages) ? p.languages : ["English"]);
          setExperience(p.experience || 0);
          setAbout(p.about || "");
          setGender(p.gender || "");
          setConsultationFee(p.consultationFee || 500);
          setCity(p.city || "");
          setState(p.state || "");
          setAddress(p.address || "");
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

      const res = await fetch("/api/doctor/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          specializations,
          services,
          keywords,
          qualifications,
          experience: Number(experience),
          about,
          gender,
          languages,
          consultationFee: Number(consultationFee),
          city,
          state,
          address
        }),
      });
      if (!res.ok) throw new Error((await res.json()).error || "Failed to save professional profile");
      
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
      <Loader2 size={36} className="animate-spin" style={{ color: "#a78bfa" }} />
    </div>
  );

  return (
    <div style={{ minHeight: "100vh", background: "#0a0f1e", padding: "2rem" }}>
      <div style={{ maxWidth: "800px", margin: "0 auto" }}>
        <Link href="/dashboard/doctor" style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", color: "#64748b", textDecoration: "none", fontSize: "0.9rem", marginBottom: "1.5rem" }}>
          <ArrowLeft size={16} /> Back to Dashboard
        </Link>
        <h1 style={{ fontSize: "1.8rem", fontWeight: 800, color: "white", marginBottom: "0.25rem" }}>Doctor Profile</h1>
        <p style={{ color: "#94a3b8", marginBottom: "2rem" }}>Update your professional details to attract more patients.</p>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
          
          {/* Account Details */}
          <section style={{ padding: "2rem", background: "rgba(17,24,39,0.8)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "1.5rem" }}>
            <h3 style={{ color: "white", fontWeight: 700, marginBottom: "1.5rem", display: "flex", alignItems: "center", gap: "0.6rem" }}>
              <User size={18} style={{ color: "#a78bfa" }} /> Personal Basics
            </h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "1.25rem" }}>
              <div>
                <label style={{ fontSize: "0.8rem", color: "#64748b", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>Full Name</label>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Dr. John Doe" style={inp} required />
              </div>
            </div>
          </section>

          {/* Professional Details */}
          <section style={{ padding: "2rem", background: "rgba(17,24,39,0.8)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "1.5rem" }}>
            <h3 style={{ color: "white", fontWeight: 700, marginBottom: "1.5rem", display: "flex", alignItems: "center", gap: "0.6rem" }}>
              <Stethoscope size={18} style={{ color: "#34d399" }} /> Professional Information
            </h3>
            
            <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "1.5rem" }}>
              <div>
                <label style={{ fontSize: "0.8rem", color: "#64748b", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>About / Bio</label>
                <textarea value={about} onChange={(e) => setAbout(e.target.value)} placeholder="Describe your experience and practice..." style={{ ...inp, minHeight: "100px", resize: "vertical" }} />
              </div>

              <div>
                <label style={{ fontSize: "0.8rem", color: "#64748b", fontWeight: 600, display: "block", marginBottom: "0.5rem" }}>Specializations</label>
                <div style={{ display: "flex", gap: "0.5rem", marginBottom: "0.5rem" }}>
                  <input value={newSpecialty} onChange={(e) => setNewSpecialty(e.target.value)} placeholder="e.g. Cardiology" style={{ ...inp, flex: 1 }}
                    onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addItem(specializations, setSpecializations, newSpecialty, setNewSpecialty))} />
                  <button type="button" onClick={() => addItem(specializations, setSpecializations, newSpecialty, setNewSpecialty)} style={{ padding: "0.75rem 1.25rem", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "0.75rem", color: "white", cursor: "pointer", fontWeight: 600 }}>Add</button>
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                  {specializations.map((s) => (
                    <span key={s} style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", padding: "0.3rem 0.8rem", background: "rgba(52,211,153,0.1)", border: "1px solid rgba(52,211,153,0.2)", borderRadius: "999px", color: "#34d399", fontSize: "0.8rem" }}>
                      {s} <button type="button" onClick={() => removeItem(specializations, setSpecializations, s)} style={{ background: "none", border: "none", color: "#34d399", cursor: "pointer", lineHeight: 1 }}>×</button>
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <label style={{ fontSize: "0.8rem", color: "#64748b", fontWeight: 600, display: "block", marginBottom: "0.5rem" }}>Qualifications</label>
                <div style={{ display: "flex", gap: "0.5rem", marginBottom: "0.5rem" }}>
                  <input value={newQualification} onChange={(e) => setNewQualification(e.target.value)} placeholder="e.g. MBBS, MD" style={{ ...inp, flex: 1 }}
                    onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addItem(qualifications, setQualifications, newQualification, setNewQualification))} />
                  <button type="button" onClick={() => addItem(qualifications, setQualifications, newQualification, setNewQualification)} style={{ padding: "0.75rem 1.25rem", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "0.75rem", color: "white", cursor: "pointer", fontWeight: 600 }}>Add</button>
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                  {qualifications.map((q) => (
                    <span key={q} style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", padding: "0.3rem 0.8rem", background: "rgba(167,139,250,0.1)", border: "1px solid rgba(167,139,250,0.2)", borderRadius: "999px", color: "#a78bfa", fontSize: "0.8rem" }}>
                      {q} <button type="button" onClick={() => removeItem(qualifications, setQualifications, q)} style={{ background: "none", border: "none", color: "#a78bfa", cursor: "pointer", lineHeight: 1 }}>×</button>
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <label style={{ fontSize: "0.8rem", color: "#64748b", fontWeight: 600, display: "block", marginBottom: "0.5rem" }}>Services Offered</label>
                <div style={{ display: "flex", gap: "0.5rem", marginBottom: "0.5rem" }}>
                  <input value={newService} onChange={(e) => setNewService(e.target.value)} placeholder="e.g. Root Canal, Heart Surgery" style={{ ...inp, flex: 1 }}
                    onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addItem(services, setServices, newService, setNewService))} />
                  <button type="button" onClick={() => addItem(services, setServices, newService, setNewService)} style={{ padding: "0.75rem 1.25rem", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "0.75rem", color: "white", cursor: "pointer", fontWeight: 600 }}>Add</button>
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                  {services.map((s) => (
                    <span key={s} style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", padding: "0.3rem 0.8rem", background: "rgba(96,165,250,0.1)", border: "1px solid rgba(96,165,250,0.2)", borderRadius: "999px", color: "#60a5fa", fontSize: "0.8rem" }}>
                      {s} <button type="button" onClick={() => removeItem(services, setServices, s)} style={{ background: "none", border: "none", color: "#60a5fa", cursor: "pointer", lineHeight: 1 }}>×</button>
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <label style={{ fontSize: "0.8rem", color: "#64748b", fontWeight: 600, display: "block", marginBottom: "0.5rem" }}>Search Keywords</label>
                <div style={{ display: "flex", gap: "0.5rem", marginBottom: "0.5rem" }}>
                  <input value={newKeyword} onChange={(e) => setNewKeyword(e.target.value)} placeholder="e.g. diabetes, sugar, heart attack" style={{ ...inp, flex: 1 }}
                    onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addItem(keywords, setKeywords, newKeyword, setNewKeyword))} />
                  <button type="button" onClick={() => addItem(keywords, setKeywords, newKeyword, setNewKeyword)} style={{ padding: "0.75rem 1.25rem", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "0.75rem", color: "white", cursor: "pointer", fontWeight: 600 }}>Add</button>
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                  {keywords.map((k) => (
                    <span key={k} style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", padding: "0.3rem 0.8rem", background: "rgba(244,114,182,0.1)", border: "1px solid rgba(244,114,182,0.2)", borderRadius: "999px", color: "#f472b6", fontSize: "0.8rem" }}>
                      {k} <button type="button" onClick={() => removeItem(keywords, setKeywords, k)} style={{ background: "none", border: "none", color: "#f472b6", cursor: "pointer", lineHeight: 1 }}>×</button>
                    </span>
                  ))}
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.25rem" }}>
                <div>
                  <label style={{ fontSize: "0.8rem", color: "#64748b", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>Experience (Years)</label>
                  <input type="number" min="0" value={experience} onChange={(e) => setExperience(Number(e.target.value))} style={inp} />
                </div>
                <div>
                  <label style={{ fontSize: "0.8rem", color: "#64748b", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>Gender</label>
                  <select value={gender} onChange={(e) => setGender(e.target.value)} style={{ ...inp, appearance: "none" }}>
                    <option value="" style={{ color: "black" }}>Select Gender</option>
                    <option value="Male" style={{ color: "black" }}>Male</option>
                    <option value="Female" style={{ color: "black" }}>Female</option>
                    <option value="Other" style={{ color: "black" }}>Other</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: "0.8rem", color: "#64748b", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>Languages Spoken</label>
                  <div style={{ display: "flex", gap: "0.5rem", marginBottom: "0.5rem" }}>
                    <input value={newLanguage} onChange={(e) => setNewLanguage(e.target.value)} placeholder="e.g. English" style={{ ...inp, flex: 1 }}
                      onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addItem(languages, setLanguages, newLanguage, setNewLanguage))} />
                    <button type="button" onClick={() => addItem(languages, setLanguages, newLanguage, setNewLanguage)} style={{ padding: "0.75rem", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "0.75rem", color: "white", cursor: "pointer", fontWeight: 600 }}>+</button>
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                    {languages.map((l) => (
                      <span key={l} style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", padding: "0.2rem 0.6rem", background: "rgba(255,255,255,0.05)", borderRadius: "0.4rem", color: "#cbd5e1", fontSize: "0.75rem" }}>
                        {l} <button type="button" onClick={() => removeItem(languages, setLanguages, l)} style={{ background: "none", border: "none", color: "#94a3b8", cursor: "pointer" }}>×</button>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Consultation Settings */}
          <section style={{ padding: "2rem", background: "rgba(17,24,39,0.8)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "1.5rem" }}>
            <h3 style={{ color: "white", fontWeight: 700, marginBottom: "1.5rem", display: "flex", alignItems: "center", gap: "0.6rem" }}>
              <DollarSign size={18} style={{ color: "#f59e0b" }} /> Settings & Fees
            </h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "1.25rem" }}>
              <div>
                <label style={{ fontSize: "0.8rem", color: "#64748b", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>Standard Consultation Fee (₹)</label>
                <input type="number" min="0" value={consultationFee} onChange={(e) => setConsultationFee(Number(e.target.value))} style={inp} />
              </div>
            </div>
          </section>

          {/* Location */}
          <section style={{ padding: "2rem", background: "rgba(17,24,39,0.8)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "1.5rem" }}>
            <h3 style={{ color: "white", fontWeight: 700, marginBottom: "1.5rem", display: "flex", alignItems: "center", gap: "0.6rem" }}>
              <MapPin size={18} style={{ color: "#60a5fa" }} /> Clinic / Practice Location
            </h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.25rem", marginBottom: "1.25rem" }}>
              <div>
                <label style={{ fontSize: "0.8rem", color: "#64748b", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>City</label>
                <input type="text" value={city} onChange={(e) => setCity(e.target.value)} placeholder="e.g. Mumbai" style={inp} />
              </div>
              <div>
                <label style={{ fontSize: "0.8rem", color: "#64748b", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>State</label>
                <input type="text" value={state} onChange={(e) => setState(e.target.value)} placeholder="e.g. Maharashtra" style={inp} />
              </div>
            </div>
            <div>
              <label style={{ fontSize: "0.8rem", color: "#64748b", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>Full Address</label>
              <input type="text" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Street, Clinic name, etc." style={inp} />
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
            <button type="submit" disabled={saving || ((currentPassword.length > 0) !== (newPassword.length > 0))} style={{ padding: "0.75rem 2rem", background: "linear-gradient(135deg,#a78bfa,#7c3aed)", border: "none", borderRadius: "999px", color: "white", fontWeight: 700, cursor: saving ? "not-allowed" : "pointer", display: "flex", alignItems: "center", gap: "0.5rem" }}>
              {saving ? <Loader2 size={16} className="animate-spin" /> : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
