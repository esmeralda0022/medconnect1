"use client";

import { useEffect, useState } from "react";
import { Users, PlayCircle, Loader2 } from "lucide-react";

export default function DoctorQueueManager({ doctorId }: { doctorId: string }) {
  const [queue, setQueue] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [calling, setCalling] = useState(false);

  const fetchQueue = async () => {
    try {
      const res = await fetch(`/api/queue/${doctorId}`);
      if (res.ok) setQueue((await res.json()).data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQueue();
    const interval = setInterval(fetchQueue, 15000);
    return () => clearInterval(interval);
  }, [doctorId]);

  const callNextPatient = async () => {
    if (!queue?.waitingList?.length) return;
    const nextAppt = queue.waitingList[0];
    setCalling(true);
    try {
      const res = await fetch(`/api/appointments/${nextAppt.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "IN_PROGRESS" }),
      });
      if (res.ok) {
        await fetchQueue();
      }
    } finally {
      setCalling(false);
    }
  };

  if (loading) {
    return (
      <div style={{ padding: "2rem", background: "rgba(17,24,39,0.8)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "1.5rem", textAlign: "center" }}>
        <Loader2 className="animate-spin" size={24} style={{ color: "#a78bfa", margin: "0 auto" }} />
      </div>
    );
  }

  return (
    <div style={{ padding: "2rem", background: "rgba(17,24,39,0.8)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "1.5rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
        <h3 style={{ fontSize: "1.1rem", fontWeight: 700, color: "white", display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <Users size={18} style={{ color: "#29a3f5" }} />
          Live Queue Management
        </h3>
        <span style={{ fontSize: "0.85rem", padding: "0.2rem 0.6rem", background: "rgba(255,255,255,0.05)", borderRadius: "999px", color: "#94a3b8" }}>
          {queue?.waitingCount || 0} Waiting
        </span>
      </div>

      {queue?.currentAppointment ? (
        <div style={{ padding: "1rem", background: "rgba(34,197,94,0.1)", border: "1px solid rgba(34,197,94,0.2)", borderRadius: "1rem", marginBottom: "1.5rem" }}>
          <p style={{ fontSize: "0.75rem", color: "#34d399", fontWeight: 700, marginBottom: "0.25rem" }}>CURRENTLY CONSULTING</p>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <p style={{ color: "white", fontWeight: 600 }}>Started at {queue.currentAppointment.startTime}</p>
          </div>
        </div>
      ) : (
        <div style={{ padding: "1rem", background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)", borderRadius: "1rem", marginBottom: "1.5rem", color: "#64748b", fontSize: "0.9rem" }}>
          No patient currently in consultation.
        </div>
      )}

      {queue?.waitingList && queue.waitingList.length > 0 ? (
        <div>
          <h4 style={{ fontSize: "0.85rem", color: "#64748b", marginBottom: "0.75rem" }}>Next in Line</h4>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "1rem", background: "rgba(41,163,245,0.05)", border: "1px solid rgba(41,163,245,0.2)", borderRadius: "1rem" }}>
            <div>
              <p style={{ color: "white", fontWeight: 700 }}>{queue.waitingList[0].patientName}</p>
              <p style={{ color: "#94a3b8", fontSize: "0.8rem" }}>Slot: {queue.waitingList[0].startTime}</p>
            </div>
            <button
              onClick={callNextPatient}
              disabled={calling}
              style={{
                display: "flex", alignItems: "center", gap: "0.4rem",
                padding: "0.5rem 1rem", background: "#29a3f5", color: "white",
                border: "none", borderRadius: "0.5rem", fontWeight: 700, fontSize: "0.85rem",
                cursor: calling ? "not-allowed" : "pointer", opacity: calling ? 0.7 : 1
              }}
            >
              {calling ? <Loader2 size={16} className="animate-spin" /> : <PlayCircle size={16} />}
              Call Next
            </button>
          </div>

          {queue.waitingList.length > 1 && (
            <p style={{ fontSize: "0.8rem", color: "#64748b", marginTop: "1rem" }}>
              + {queue.waitingList.length - 1} more patients waiting
            </p>
          )}
        </div>
      ) : (
        <p style={{ color: "#64748b", fontSize: "0.9rem", textAlign: "center", padding: "1rem" }}>
          Queue is empty.
        </p>
      )}
    </div>
  );
}
