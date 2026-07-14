"use client";

import { useEffect, useState } from "react";
import { Users, Loader2 } from "lucide-react";

export default function PatientQueueTracker({ doctorId }: { doctorId: string }) {
  const [queue, setQueue] = useState<any>(null);
  const [loading, setLoading] = useState(true);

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

  if (loading) {
    return (
      <div style={{ padding: "1.5rem", background: "rgba(17,24,39,0.8)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "1.5rem", textAlign: "center" }}>
        <Loader2 className="animate-spin" size={24} style={{ color: "#a78bfa", margin: "0 auto" }} />
      </div>
    );
  }

  // If the patient has no position in the queue, don't show the tracker
  if (!queue || queue.patientPosition === null) {
    return null;
  }

  const { patientPosition, currentAppointment } = queue;

  return (
    <div style={{ padding: "1.5rem", background: "linear-gradient(135deg, rgba(41,163,245,0.1), rgba(167,139,250,0.1))", border: "1px solid rgba(41,163,245,0.3)", borderRadius: "1.5rem", marginBottom: "2rem" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "1rem" }}>
        <div style={{ width: "40px", height: "40px", borderRadius: "50%", background: "#29a3f5", display: "flex", alignItems: "center", justifyContent: "center", color: "white" }}>
          <Users size={20} />
        </div>
        <div>
          <h3 style={{ fontSize: "1.1rem", fontWeight: 800, color: "white" }}>Live Queue Status</h3>
          <p style={{ color: "#94a3b8", fontSize: "0.85rem" }}>Updates every 15 seconds</p>
        </div>
      </div>

      <div style={{ background: "rgba(10,15,30,0.5)", padding: "1rem", borderRadius: "1rem" }}>
        {patientPosition === 1 ? (
          <div style={{ color: "#34d399" }}>
            <p style={{ fontWeight: 800, fontSize: "1.2rem", marginBottom: "0.25rem" }}>You are NEXT in line!</p>
            <p style={{ fontSize: "0.9rem" }}>Please be ready. The doctor is wrapping up the current consultation.</p>
          </div>
        ) : (
          <div>
            <p style={{ color: "white", fontWeight: 700, fontSize: "1.1rem", marginBottom: "0.25rem" }}>
              There are <span style={{ color: "#29a3f5" }}>{patientPosition - 1}</span> patients ahead of you.
            </p>
            <p style={{ color: "#94a3b8", fontSize: "0.9rem" }}>Estimated wait time: ~{(patientPosition - 1) * 15} mins</p>
          </div>
        )}
      </div>

      {currentAppointment && (
        <div style={{ marginTop: "1rem", fontSize: "0.85rem", color: "#64748b", display: "flex", justifyContent: "space-between" }}>
          <span>Doctor is currently seeing a patient</span>
          <span>Since {currentAppointment.startTime}</span>
        </div>
      )}
    </div>
  );
}
