"use client";

import { useState, useEffect, use } from "react";
import { Loader2, Save, UserPen } from "lucide-react";
import { useRouter } from "next/navigation";

export default function EditDoctorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    consultationFee: 0,
    videoConsultFee: 0,
    experience: 0,
    about: "",
    gender: "",
    services: "",
    keywords: "",
    city: "",
    state: "",
    address: "",
  });

  useEffect(() => {
    const fetchDoctor = async () => {
      try {
        const response = await fetch(`/api/hospital/doctors/${id}`);
        const json = await response.json();
        if (!response.ok) throw new Error(json.error || "Failed to load doctor");
        
        if (json.data) {
          setFormData({
            consultationFee: json.data.consultationFee || 0,
            videoConsultFee: json.data.videoConsultFee || 0,
            experience: json.data.experience || 0,
            about: json.data.about || "",
            gender: json.data.gender || "",
            services: Array.isArray(json.data.services) ? json.data.services.join(", ") : "",
            keywords: Array.isArray(json.data.keywords) ? json.data.keywords.join(", ") : "",
            city: json.data.city || "",
            state: json.data.state || "",
            address: json.data.address || "",
          });
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred");
      } finally {
        setIsLoading(false);
      }
    };
    fetchDoctor();
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await fetch(`/api/hospital/doctors/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          consultationFee: Number(formData.consultationFee),
          videoConsultFee: Number(formData.videoConsultFee),
          experience: Number(formData.experience),
          services: formData.services.split(",").map(s => s.trim()).filter(Boolean),
          keywords: formData.keywords.split(",").map(k => k.trim()).filter(Boolean),
        }),
      });
      const json = await response.json();
      if (!response.ok) throw new Error(json.error || "Failed to update doctor");
      setSuccess("Doctor profile updated successfully!");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update doctor");
    } finally {
      setIsSaving(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  if (isLoading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", padding: "4rem" }}>
        <Loader2 className="animate-spin" style={{ color: "#29a3f5" }} size={32} />
      </div>
    );
  }

  return (
    <div className="card" style={{ maxWidth: "600px", margin: "0 auto", padding: "2rem" }}>
      <button 
        onClick={() => router.back()} 
        style={{ background: "none", border: "none", color: "#94a3b8", cursor: "pointer", marginBottom: "1rem" }}
      >
        &larr; Back to Doctors
      </button>

      <h1 style={{ fontSize: "1.5rem", fontWeight: 700, color: "white", marginBottom: "1.5rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
        <UserPen style={{ color: "#29a3f5" }} /> Edit Doctor Details
      </h1>

      {error && <div style={{ padding: "1rem", background: "rgba(239, 68, 68, 0.1)", color: "#ef4444", borderRadius: "0.5rem", marginBottom: "1.5rem" }}>{error}</div>}
      {success && <div style={{ padding: "1rem", background: "rgba(34, 197, 94, 0.1)", color: "#22c55e", borderRadius: "0.5rem", marginBottom: "1.5rem" }}>{success}</div>}

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <label style={{ fontSize: "0.85rem", fontWeight: 600, color: "#64748b" }}>Consultation Fee (₹)</label>
            <input type="number" name="consultationFee" value={formData.consultationFee} onChange={handleChange} required className="form-input" />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <label style={{ fontSize: "0.85rem", fontWeight: 600, color: "#64748b" }}>Video Consult Fee (₹)</label>
            <input type="number" name="videoConsultFee" value={formData.videoConsultFee} onChange={handleChange} className="form-input" />
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
          <label style={{ fontSize: "0.85rem", fontWeight: 600, color: "#64748b" }}>Experience (Years)</label>
          <input type="number" name="experience" value={formData.experience} onChange={handleChange} className="form-input" />
        </div>
        
        <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
          <label style={{ fontSize: "0.85rem", fontWeight: 600, color: "#64748b" }}>Gender</label>
          <select name="gender" value={formData.gender} onChange={handleChange as any} className="form-input">
            <option value="">Select Gender</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
          <label style={{ fontSize: "0.85rem", fontWeight: 600, color: "#64748b" }}>Services Provided (comma separated)</label>
          <input type="text" name="services" value={formData.services} onChange={handleChange} className="form-input" placeholder="e.g. Root Canal, Teeth Whitening" />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
          <label style={{ fontSize: "0.85rem", fontWeight: 600, color: "#64748b" }}>Search Keywords (comma separated)</label>
          <input type="text" name="keywords" value={formData.keywords} onChange={handleChange} className="form-input" placeholder="e.g. sugar, diabetes, heart attack" />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
          <label style={{ fontSize: "0.85rem", fontWeight: 600, color: "#64748b" }}>About</label>
          <textarea name="about" value={formData.about} onChange={handleChange} className="form-input" rows={4} />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <label style={{ fontSize: "0.85rem", fontWeight: 600, color: "#64748b" }}>City</label>
            <input type="text" name="city" value={formData.city} onChange={handleChange} className="form-input" />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <label style={{ fontSize: "0.85rem", fontWeight: 600, color: "#64748b" }}>State</label>
            <input type="text" name="state" value={formData.state} onChange={handleChange} className="form-input" />
          </div>
        </div>

        <button type="submit" disabled={isSaving} className="btn-primary" style={{ marginTop: "1rem", justifyContent: "center", padding: "0.85rem" }}>
          {isSaving ? <Loader2 className="animate-spin" /> : <><Save size={18} /> Save Changes</>}
        </button>
      </form>

      <style jsx>{`
        .form-input {
          width: 100%;
          padding: 0.75rem 1rem;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 0.5rem;
          color: white;
          outline: none;
          transition: all 0.2s;
        }
        .form-input:focus {
          border-color: #29a3f5;
          background: rgba(255,255,255,0.06);
        }
      `}</style>
    </div>
  );
}
