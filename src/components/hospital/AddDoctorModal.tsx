import { useState } from "react";
import { X, Search, Loader2, CheckCircle, AlertCircle } from "lucide-react";

interface AddDoctorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function AddDoctorModal({ isOpen, onClose, onSuccess }: AddDoctorModalProps) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const res = await fetch("/api/hospital/doctors/invite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to invite doctor");
      }

      setSuccess("Doctor successfully affiliated with your hospital!");
      setTimeout(() => {
        onSuccess();
        onClose();
        setEmail("");
        setSuccess(null);
      }, 1500);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("An unknown error occurred");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)" }}>
      <div style={{ background: "#1e293b", width: "100%", maxWidth: "450px", borderRadius: "1.5rem", padding: "2rem", position: "relative", border: "1px solid rgba(255,255,255,0.1)", boxShadow: "0 25px 50px -12px rgba(0,0,0,0.5)" }}>
        <button onClick={onClose} style={{ position: "absolute", top: "1.5rem", right: "1.5rem", background: "none", border: "none", color: "#94a3b8", cursor: "pointer" }}>
          <X size={20} />
        </button>

        <h2 style={{ fontSize: "1.5rem", fontWeight: 700, color: "white", marginBottom: "0.5rem" }}>Add Doctor to Roster</h2>
        <p style={{ color: "#94a3b8", fontSize: "0.9rem", marginBottom: "2rem", lineHeight: "1.5" }}>
          Enter the registered email address of the doctor you want to affiliate with your hospital.
        </p>

        {error && (
          <div style={{ padding: "1rem", background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: "0.75rem", display: "flex", alignItems: "flex-start", gap: "0.75rem", marginBottom: "1.5rem" }}>
             <AlertCircle size={18} style={{ color: "#ef4444", flexShrink: 0, marginTop: "2px" }} />
             <p style={{ color: "#fca5a5", fontSize: "0.85rem", lineHeight: "1.4" }}>{error}</p>
          </div>
        )}

        {success && (
          <div style={{ padding: "1rem", background: "rgba(52,211,153,0.1)", border: "1px solid rgba(52,211,153,0.2)", borderRadius: "0.75rem", display: "flex", alignItems: "flex-start", gap: "0.75rem", marginBottom: "1.5rem" }}>
             <CheckCircle size={18} style={{ color: "#34d399", flexShrink: 0, marginTop: "2px" }} />
             <p style={{ color: "#6ee7b7", fontSize: "0.85rem", lineHeight: "1.4" }}>{success}</p>
          </div>
        )}

        <form onSubmit={handleInvite}>
          <div style={{ position: "relative", marginBottom: "1.5rem" }}>
            <Search size={18} style={{ position: "absolute", left: "1rem", top: "50%", transform: "translateY(-50%)", color: "#64748b" }} />
            <input 
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="doctor@example.com"
              required
              style={{ width: "100%", padding: "0.875rem 1rem 0.875rem 2.75rem", background: "rgba(0,0,0,0.2)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "1rem", color: "white", outline: "none", fontSize: "0.95rem" }}
            />
          </div>

          <div style={{ display: "flex", gap: "1rem" }}>
            <button type="button" onClick={onClose} style={{ flex: 1, padding: "0.875rem", background: "rgba(255,255,255,0.05)", color: "white", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "1rem", fontWeight: 600, cursor: "pointer" }}>
              Cancel
            </button>
            <button type="submit" disabled={loading} style={{ flex: 1, padding: "0.875rem", background: "#34d399", color: "#064e3b", border: "none", borderRadius: "1rem", fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem", cursor: "pointer" }}>
              {loading ? <Loader2 size={18} className="animate-spin" /> : "Add Doctor"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
