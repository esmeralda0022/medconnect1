"use client";

import { useEffect, useState } from "react";
import { HMSRoomProvider } from "@100mslive/react-sdk";
import VideoRoom from "@/components/consultations/VideoRoom";
import EncounterForm from "@/components/consultations/EncounterForm";
import { useParams, useRouter } from "next/navigation";
import { Loader2, ArrowLeft, ClipboardList, X } from "lucide-react";

export default function MeetingPage() {
  const params = useParams();
  const router = useRouter();
  const [appointment, setAppointment] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isNotesOpen, setIsNotesOpen] = useState(false);

  useEffect(() => {
    const fetchAppointment = async () => {
      try {
        const res = await fetch(`/api/appointments/${params.id}`);
        const { data } = await res.json();
        if (!res.ok) throw new Error("Failed to load appointment");
        
        if (data.type !== "VIDEO" || !data.roomId) {
          throw new Error("This is not a video appointment or room is not ready.");
        }
        
        setAppointment(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Error loading meeting");
      } finally {
        setLoading(false);
      }
    };

    if (params.id) fetchAppointment();
  }, [params.id]);

  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh", background: "#0f172a" }}>
        <Loader2 size={40} className="animate-spin" style={{ color: "#29a3f5" }} />
      </div>
    );
  }

  const isDoctor = appointment.isDoctor;
  const role = isDoctor ? "host" : "guest";


  if (error || !appointment) {
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100vh", background: "#0f172a", color: "white" }}>
        <h2 style={{ fontSize: "1.5rem", fontWeight: 700, marginBottom: "1rem" }}>⚠️ {error || "Appointment not found"}</h2>
        <button onClick={() => router.back()} className="btn-ghost" style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <ArrowLeft size={18} /> Go Back
        </button>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: "#0f172a", padding: "2rem", display: "flex", flexDirection: "column" }}>
      <header style={{ maxWidth: "1200px", width: "100%", margin: "0 auto 2rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h1 style={{ color: "white", fontSize: "1.25rem", fontWeight: 700 }}>Virtual Consultation</h1>
          <p style={{ color: "#94a3b8", fontSize: "0.85rem" }}>Meeting ID: {appointment.roomId}</p>
        </div>
        <div style={{ display: "flex", gap: "1rem" }}>
          {role === "host" && (
            <button 
              onClick={() => setIsNotesOpen(!isNotesOpen)} 
              className="btn-primary" 
              style={{ display: "flex", alignItems: "center", gap: "0.5rem", background: isNotesOpen ? "#1e293b" : "#29a3f5" }}
            >
              <ClipboardList size={18} /> {isNotesOpen ? "Hide Notes" : "Clinical Notes"}
            </button>
          )}
          <button onClick={() => router.back()} className="btn-ghost" style={{ padding: "0.5rem 1rem", fontSize: "0.85rem" }}>
            Leave Room
          </button>
        </div>
      </header>

      <main style={{ maxWidth: "1200px", width: "100%", margin: "0 auto", display: "grid", gridTemplateColumns: isNotesOpen ? "1fr 400px" : "1fr", gap: "2rem", flex: 1 }}>
        <div style={{ width: "100%" }}>
          <HMSRoomProvider>
            <VideoRoom roomId={appointment.roomId} role={role} />
          </HMSRoomProvider>
        </div>

        {isNotesOpen && (
          <aside style={{ height: "600px", overflowY: "auto", borderRadius: "1.5rem", position: "relative" }}>
             <EncounterForm 
               appointmentId={appointment.id} 
               onSuccess={() => {
                 setIsNotesOpen(false);
                 router.push("/dashboard/doctor");
               }} 
             />
          </aside>
        )}
      </main>

      <footer style={{ maxWidth: "1200px", width: "100%", margin: "2rem auto 0", padding: "1.5rem", background: "rgba(255,255,255,0.03)", borderRadius: "1rem", border: "1px solid rgba(255,255,255,0.05)" }}>
         <h4 style={{ color: "white", fontSize: "0.9rem", fontWeight: 600, marginBottom: "0.5rem" }}>Appointment Details</h4>
         <p style={{ color: "#64748b", fontSize: "0.8rem" }}>
           Doctor: Dr. {appointment.doctor.user.name} · Patient: {appointment.patient.name}
         </p>
         {appointment.symptoms && (
            <p style={{ color: "#64748b", fontSize: "0.8rem", marginTop: "0.5rem" }}>
              Symptoms: {appointment.symptoms}
            </p>
         )}
      </footer>
    </div>
  );
}

