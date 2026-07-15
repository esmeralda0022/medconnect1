"use client";

import { useState, useEffect } from "react";
import { Loader2, Save, Building2 } from "lucide-react";

export default function HospitalProfileEditPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    address: "",
    city: "",
    state: "",
  });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await fetch("/api/hospital/profile");
        const json = await response.json();
        if (!response.ok) throw new Error(json.error || "Failed to load profile");
        
        if (json.data) {
          setFormData({
            name: json.data.name || "",
            phone: json.data.phone || "",
            address: json.data.address || "",
            city: json.data.city || "",
            state: json.data.state || "",
          });
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred");
      } finally {
        setIsLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await fetch("/api/hospital/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const json = await response.json();
      if (!response.ok) throw new Error(json.error || "Failed to update profile");
      setSuccess("Profile updated successfully!");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update profile");
    } finally {
      setIsSaving(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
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
      <h1 style={{ fontSize: "1.5rem", fontWeight: 700, color: "white", marginBottom: "1.5rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
        <Building2 style={{ color: "#a78bfa" }} /> Edit Hospital Profile
      </h1>

      {error && <div style={{ padding: "1rem", background: "rgba(239, 68, 68, 0.1)", color: "#ef4444", borderRadius: "0.5rem", marginBottom: "1.5rem" }}>{error}</div>}
      {success && <div style={{ padding: "1rem", background: "rgba(34, 197, 94, 0.1)", color: "#22c55e", borderRadius: "0.5rem", marginBottom: "1.5rem" }}>{success}</div>}

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
          <label style={{ fontSize: "0.85rem", fontWeight: 600, color: "#64748b" }}>Hospital Name</label>
          <input type="text" name="name" value={formData.name} onChange={handleChange} required className="form-input" placeholder="e.g. Apollo Hospital" />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
          <label style={{ fontSize: "0.85rem", fontWeight: 600, color: "#64748b" }}>Phone</label>
          <input type="text" name="phone" value={formData.phone} onChange={handleChange} className="form-input" placeholder="+1234567890" />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
          <label style={{ fontSize: "0.85rem", fontWeight: 600, color: "#64748b" }}>Address</label>
          <input type="text" name="address" value={formData.address} onChange={handleChange} className="form-input" placeholder="123 Health Ave" />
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
