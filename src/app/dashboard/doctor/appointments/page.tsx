"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Calendar,
  Clock,
  CheckCircle,
  XCircle,
  User,
  Video,
  Phone,
  Stethoscope,
  Loader2,
  ArrowLeft,
  Search,
  Filter,
} from "lucide-react";
import Link from "next/link";

const STATUS_STYLES: Record<string, { bg: string; color: string; label: string }> = {
  PENDING:    { bg: "rgba(245,158,11,0.1)",  color: "#f59e0b", label: "Pending" },
  CONFIRMED:  { bg: "rgba(41,163,245,0.1)",  color: "#29a3f5", label: "Confirmed" },
  IN_PROGRESS:{ bg: "rgba(167,139,250,0.1)", color: "#a78bfa", label: "In Progress" },
  COMPLETED:  { bg: "rgba(34,197,94,0.1)",   color: "#22c55e", label: "Completed" },
  CANCELLED:  { bg: "rgba(239,68,68,0.1)",   color: "#ef4444", label: "Cancelled" },
  NO_SHOW:    { bg: "rgba(100,116,139,0.1)", color: "#64748b", label: "No Show" },
};

const TYPE_ICON: Record<string, React.ReactNode> = {
  IN_PERSON: <Stethoscope size={14} />,
  VIDEO:     <Video size={14} />,
  PHONE:     <Phone size={14} />,
};

export default function DoctorAppointmentsPage() {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);
  const [filter, setFilter] = useState("ALL");
  const [search, setSearch] = useState("");

  const fetchAppointments = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/appointments/doctor");
      const json = await res.json();
      if (res.ok) setAppointments(json.data || []);
    } catch (err) {
      console.error("Failed to fetch appointments", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  const updateStatus = async (appointmentId: string, status: string) => {
    setUpdating(appointmentId);
    try {
      const res = await fetch("/api/appointments/doctor", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ appointmentId, status }),
      });
      if (res.ok) {
        setAppointments((prev) =>
          prev.map((a) =>
            a.id === appointmentId
              ? { ...a, status, isCompleted: status === "COMPLETED" }
              : a
          )
        );
      }
    } catch (err) {
      console.error("Failed to update appointment", err);
    } finally {
      setUpdating(null);
    }
  };

  const filtered = appointments.filter((a) => {
    const matchesFilter = filter === "ALL" || a.status === filter;
    const matchesSearch =
      !search ||
      a.patient.name.toLowerCase().includes(search.toLowerCase()) ||
      (a.symptoms || "").toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const counts = appointments.reduce(
    (acc, a) => {
      acc[a.status] = (acc[a.status] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  return (
    <div style={{ padding: "2rem", maxWidth: "1200px", margin: "0 auto" }}>
      {/* Header */}
      <div style={{ marginBottom: "2.5rem" }}>
        <Link
          href="/dashboard/doctor"
          style={{
            display: "inline-flex", alignItems: "center", gap: "0.5rem",
            color: "#64748b", textDecoration: "none", fontSize: "0.85rem",
            fontWeight: 600, marginBottom: "1.25rem",
          }}
        >
          <ArrowLeft size={15} /> Back to Dashboard
        </Link>
        <h1 style={{ fontSize: "2rem", fontWeight: 800, color: "white" }}>
          Appointment <span className="gradient-text">Manager</span>
        </h1>
        <p style={{ color: "#94a3b8", marginTop: "0.25rem" }}>
          Review, confirm, and complete patient appointments.
        </p>
      </div>
      {/* Stats Strip */}
      <div style={{ display: "flex", gap: "1rem", marginBottom: "2rem", flexWrap: "wrap" }}>
        {Object.entries(STATUS_STYLES).map(([status, style]) => (
          <div
            key={status}
            style={{
              padding: "0.75rem 1.25rem",
              background: style.bg,
              border: `1px solid ${style.color}30`,
              borderRadius: "1rem",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
            }}
          >
            <span style={{ fontSize: "1.25rem", fontWeight: 800, color: style.color }}>
              {counts[status] || 0}
            </span>
            <span style={{ fontSize: "0.75rem", color: style.color, fontWeight: 600 }}>
              {style.label}
            </span>
          </div>
        ))}
      </div>

      {/* Filters & Search */}
      <div style={{ display: "flex", gap: "1rem", marginBottom: "2rem", flexWrap: "wrap", alignItems: "center" }}>
        <div style={{ position: "relative", flex: 1, minWidth: "200px", maxWidth: "380px" }}>
          <Search size={16} style={{ position: "absolute", left: "1rem", top: "50%", transform: "translateY(-50%)", color: "#64748b" }} />
          <input
            type="text"
            placeholder="Search patient or symptom..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              width: "100%", padding: "0.65rem 1rem 0.65rem 2.75rem",
              background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: "1rem", color: "white", outline: "none", fontSize: "0.9rem",
            }}
          />
        </div>
        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
          {["ALL", "PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"].map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              style={{
                padding: "0.5rem 1rem",
                borderRadius: "0.75rem",
                border: "1px solid",
                fontSize: "0.8rem",
                fontWeight: 700,
                cursor: "pointer",
                transition: "all 0.2s",
                borderColor: filter === s ? "#29a3f5" : "rgba(255,255,255,0.08)",
                background: filter === s ? "rgba(41,163,245,0.15)" : "transparent",
                color: filter === s ? "#29a3f5" : "#64748b",
              }}
            >
              {s === "ALL" ? "All" : STATUS_STYLES[s]?.label}
            </button>
          ))}
        </div>
      </div>

      {/* Appointments List */}
      {loading ? (
        <div style={{ display: "flex", justifyContent: "center", padding: "5rem" }}>
          <Loader2 size={40} className="animate-spin" style={{ color: "#29a3f5" }} />
        </div>
      ) : filtered.length === 0 ? (
        <div className="card" style={{ padding: "5rem", textAlign: "center", color: "#64748b" }}>
          <Calendar size={48} style={{ margin: "0 auto 1.5rem", opacity: 0.2 }} />
          <h3 style={{ color: "white", marginBottom: "0.5rem" }}>No appointments found</h3>
          <p style={{ fontSize: "0.9rem" }}>
            {filter !== "ALL" ? `No ${STATUS_STYLES[filter]?.label.toLowerCase()} appointments.` : "Your appointment list is empty."}
          </p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {filtered.map((app) => {
            const statusStyle = STATUS_STYLES[app.status] || STATUS_STYLES.PENDING;
            const isTerminal = app.status === "COMPLETED" || app.status === "CANCELLED" || app.status === "NO_SHOW";
            const slotDate = app.slot ? new Date(app.slot.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—";

            return (
              <div
                key={app.id}
                className="card"
                style={{
                  padding: "1.5rem",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "1.5rem",
                  flexWrap: "wrap",
                }}
              >
                {/* Patient Info */}
                <div style={{ display: "flex", alignItems: "center", gap: "1rem", minWidth: "200px" }}>
                  <div
                    style={{
                      width: 52, height: 52, borderRadius: "1rem",
                      background: "rgba(41,163,245,0.1)",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: "1.25rem", flexShrink: 0,
                    }}
                  >
                    {app.patient?.avatar ? (
                      <img src={app.patient.avatar} alt="" style={{ width: "100%", height: "100%", borderRadius: "1rem", objectFit: "cover" }} />
                    ) : "👤"}
                  </div>
                  <div>
                    <h4 style={{ fontSize: "1rem", fontWeight: 700, color: "white", marginBottom: "0.2rem" }}>
                      {app.patient?.name || "Unknown Patient"}
                    </h4>
                    <p style={{ fontSize: "0.8rem", color: "#64748b" }}>
                      {app.patient?.phone || "No phone"}
                    </p>
                  </div>
                </div>

                {/* Date & Type */}
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", color: "#94a3b8", fontSize: "0.85rem", marginBottom: "0.3rem" }}>
                    <Calendar size={14} style={{ color: "#29a3f5" }} />
                    <span>{slotDate}</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", color: "#94a3b8", fontSize: "0.85rem" }}>
                    <Clock size={14} style={{ color: "#a78bfa" }} />
                    <span>{app.slot?.startTime} – {app.slot?.endTime}</span>
                  </div>
                </div>

                {/* Type & Symptoms */}
                <div style={{ flex: 1, minWidth: "160px" }}>
                  <div
                    style={{
                      display: "inline-flex", alignItems: "center", gap: "0.4rem",
                      padding: "0.2rem 0.6rem", borderRadius: "0.5rem",
                      background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)",
                      color: "#94a3b8", fontSize: "0.75rem", fontWeight: 600, marginBottom: "0.5rem",
                    }}
                  >
                    {TYPE_ICON[app.type]} {app.type?.replace("_", " ")}
                  </div>
                  {app.symptoms && (
                    <p style={{ fontSize: "0.8rem", color: "#64748b", lineClamp: 1 }}>
                      {app.symptoms.length > 50 ? app.symptoms.slice(0, 50) + "…" : app.symptoms}
                    </p>
                  )}
                </div>

                {/* Status */}
                <div
                  style={{
                    padding: "0.3rem 0.85rem", borderRadius: "0.75rem",
                    background: statusStyle.bg, color: statusStyle.color,
                    fontSize: "0.75rem", fontWeight: 700, flexShrink: 0,
                  }}
                >
                  {statusStyle.label}
                </div>

                {/* Actions */}
                <div style={{ display: "flex", gap: "0.6rem", flexShrink: 0 }}>
                  {!isTerminal && (
                    <>
                      {app.type === "VIDEO" && app.roomId && (
                        <Link
                          href={`/consultation/meeting/${app.id}`}
                          style={{
                            padding: "0.5rem 1rem", borderRadius: "0.75rem",
                            background: "rgba(41,163,245,0.15)", color: "#29a3f5",
                            fontSize: "0.8rem", fontWeight: 700, textDecoration: "none",
                            border: "1px solid rgba(41,163,245,0.3)",
                          }}
                        >
                          Join Call
                        </Link>
                      )}
                      <button
                        onClick={() => updateStatus(app.id, "COMPLETED")}
                        disabled={updating === app.id}
                        style={{
                          display: "flex", alignItems: "center", gap: "0.4rem",
                          padding: "0.5rem 1rem", borderRadius: "0.75rem",
                          background: "rgba(34,197,94,0.1)", color: "#22c55e",
                          fontSize: "0.8rem", fontWeight: 700, border: "1px solid rgba(34,197,94,0.25)",
                          cursor: "pointer",
                        }}
                      >
                        {updating === app.id ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle size={14} />}
                        Complete
                      </button>
                      <button
                        onClick={() => updateStatus(app.id, "CANCELLED")}
                        disabled={updating === app.id}
                        style={{
                          display: "flex", alignItems: "center", gap: "0.4rem",
                          padding: "0.5rem 1rem", borderRadius: "0.75rem",
                          background: "rgba(239,68,68,0.06)", color: "#ef4444",
                          fontSize: "0.8rem", fontWeight: 700, border: "1px solid rgba(239,68,68,0.2)",
                          cursor: "pointer",
                        }}
                      >
                        <XCircle size={14} /> Cancel
                      </button>
                    </>
                  )}
                  {app.status === "COMPLETED" && (
                    <Link
                      href={`/consultation/encounter/${app.id}`}
                      style={{
                        padding: "0.5rem 1rem", borderRadius: "0.75rem",
                        background: "rgba(167,139,250,0.1)", color: "#a78bfa",
                        fontSize: "0.8rem", fontWeight: 700, textDecoration: "none",
                        border: "1px solid rgba(167,139,250,0.25)",
                      }}
                    >
                      View / Edit Record
                    </Link>
                  )}
                  {!isTerminal && (
                    <Link
                      href={`/consultation/encounter/${app.id}`}
                      style={{
                        padding: "0.5rem 1rem", borderRadius: "0.75rem",
                        background: "rgba(52,211,153,0.08)", color: "#34d399",
                        fontSize: "0.8rem", fontWeight: 700, textDecoration: "none",
                        border: "1px solid rgba(52,211,153,0.2)",
                      }}
                    >
                      Write Record
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
