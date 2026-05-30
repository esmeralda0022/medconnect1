"use client";

import { useEffect, useState } from "react";
import { 
  Settings,
  Calendar, 
  Star, 
  Plus, 
  Clock,
  FileText,
  Loader2,
  Video
} from "lucide-react";
import Link from "next/link";
import ReviewModal from "@/components/booking/ReviewModal";

export default function PatientDashboardPage() {
  const [user, setUser] = useState<any>(null);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [reviewTarget, setReviewTarget] = useState<any>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [userRes, appRes] = await Promise.all([
          fetch("/api/user/profile"),
          fetch("/api/appointments") // This needs to support patient phone or session
        ]);
        
        const userData = await userRes.json();
        const appData = await appRes.json();
        
        if (userRes.ok) setUser(userData.data);
        if (appRes.ok) setAppointments(appData.data || []);
      } catch (err) {
        console.error("Failed to fetch dashboard data", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-[#0f172a]">
        <Loader2 className="animate-spin text-blue-500" size={40} />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div style={{ padding: "2rem", maxWidth: "1200px", margin: "0 auto" }}>
      {/* Header */}
      <div style={{ marginBottom: "2.5rem", display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
        <div>
          <h1 style={{ fontSize: "2rem", fontWeight: 800, color: "white" }}>
            Hello, <span style={{ color: "#29a3f5" }}>{user.name}</span> 👋
          </h1>
          <p style={{ color: "#94a3b8", marginTop: "0.25rem" }}>
            Your health summary and upcoming visits.
          </p>
        </div>
        <div style={{ display: "flex", gap: "0.75rem" }}>
          <Link href="/dashboard/patient/profile" className="btn-ghost" style={{ padding: "0.6rem 1.25rem", fontSize: "0.9rem", textDecoration: "none" }}>
            <Settings size={18} /> Edit Profile
          </Link>
          <Link href="/" className="btn-primary" style={{ padding: "0.6rem 1.25rem", fontSize: "0.9rem", textDecoration: "none" }}>
            <Plus size={18} /> Book New Appointment
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "1.5rem", marginBottom: "3rem" }}>
         <div className="card" style={{ padding: "1.5rem", display: "flex", alignItems: "center", gap: "1rem" }}>
            <div style={{ padding: "0.75rem", background: "rgba(41, 163, 245, 0.1)", borderRadius: "1rem", color: "#29a3f5" }}>
              <Calendar size={24} />
            </div>
            <div>
              <p style={{ color: "#64748b", fontSize: "0.85rem", fontWeight: 600 }}>Upcoming Visits</p>
              <h3 style={{ fontSize: "1.5rem", fontWeight: 800, color: "white" }}>{appointments.filter(a => a.status === 'PENDING' || a.status === 'CONFIRMED').length}</h3>
            </div>
         </div>

         <Link href="/dashboard/patient/vault" className="card" style={{ padding: "1.5rem", display: "flex", alignItems: "center", gap: "1.25rem", textDecoration: "none" }}>
          <div style={{ padding: "0.75rem", background: "rgba(167, 139, 250, 0.1)", borderRadius: "1rem", color: "#a78bfa" }}>
            <FileText size={24} />
          </div>
          <div>
            <p style={{ color: "#64748b", fontSize: "0.85rem", fontWeight: 600 }}>Medical History</p>
            <h3 style={{ fontSize: "1.5rem", fontWeight: 800, color: "white" }}>View Vault</h3>
          </div>
        </Link>

         <div className="card" style={{ padding: "1.5rem", display: "flex", alignItems: "center", gap: "1rem" }}>
            <div style={{ padding: "0.75rem", background: "rgba(245, 158, 11, 0.1)", borderRadius: "1rem", color: "#f59e0b" }}>
              <Star size={24} />
            </div>
            <div>
              <p style={{ color: "#64748b", fontSize: "0.85rem", fontWeight: 600 }}>Total Consultations</p>
              <h3 style={{ fontSize: "1.5rem", fontWeight: 800, color: "white" }}>{appointments.length}</h3>
            </div>
         </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))", gap: "2rem" }}>
        {/* Appointments Section */}
        <div className="card" style={{ padding: "2rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
            <h3 style={{ fontSize: "1.1rem", fontWeight: 700, color: "white" }}>Recent Appointments</h3>
            <button style={{ color: "#29a3f5", background: "none", border: "none", fontSize: "0.85rem", cursor: "pointer", fontWeight: 600 }}>
              See All
            </button>
          </div>

          {appointments.length === 0 ? (
            <div style={{ textAlign: "center", padding: "3rem 1rem", color: "#64748b" }}>
               <Clock size={32} style={{ margin: "0 auto 1rem", opacity: 0.3 }} />
               <p style={{ fontSize: "0.9rem" }}>No appointments scheduled yet.</p>
               <Link href="/" style={{ color: "#29a3f5", textDecoration: "none", fontSize: "0.85rem", fontWeight: 600, display: "inline-block", marginTop: "1rem" }}>
                 Find a doctor →
               </Link>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
               {appointments.slice(0, 5).map((app) => (
                 <div key={app.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "1rem", background: "rgba(255,255,255,0.03)", borderRadius: "1.25rem", border: "1px solid rgba(255,255,255,0.05)" }}>
                     <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                        <div style={{ width: "48px", height: "48px", borderRadius: "1rem", background: "rgba(255,255,255,0.05)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.25rem" }}>
                          🩺
                        </div>
                        <div>
                          <h4 style={{ fontSize: "1rem", fontWeight: 700, color: "white" }}>Dr. {app.doctorName}</h4>
                          <p style={{ fontSize: "0.8rem", color: "#64748b" }}>
                            {new Date(app.date).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })} at {app.time}
                          </p>
                        </div>
                     </div>
                     
                     <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                       {app.status === "COMPLETED" ? (
                         <button 
                           onClick={() => setReviewTarget(app)}
                           style={{ padding: "0.5rem 1rem", borderRadius: "0.75rem", background: "rgba(245, 158, 11, 0.1)", color: "#f59e0b", fontSize: "0.75rem", fontWeight: 700, border: "1px solid rgba(245, 158, 11, 0.2)", cursor: "pointer" }}
                         >
                            Rate Experience
                         </button>
                       ) : (
                         <div style={{ display: "flex", gap: "0.5rem" }}>
                           {app.type === "VIDEO" && (
                              <Link 
                                href={`/consultation/meeting/${app.id}`}
                                className="btn-primary" 
                                style={{ fontSize: "0.75rem", padding: "0.45rem 0.9rem", display: "flex", alignItems: "center", gap: "0.4rem" }}
                              >
                                <Video size={14} /> Join Call
                              </Link>
                           )}
                           <span style={{ fontSize: "0.75rem", fontWeight: 700, padding: "0.45rem 0.9rem", borderRadius: "0.75rem", background: "rgba(255,255,255,0.05)", color: "#94a3b8", border: "1px solid rgba(255,255,255,0.05)" }}>
                             Details
                           </span>
                         </div>
                       )}
                     </div>
                 </div>
               ))}
            </div>
          )}
        </div>

        {/* Health Insights */}
        <div className="card" style={{ padding: "2rem" }}>
          <h3 style={{ fontSize: "1.1rem", fontWeight: 700, color: "white", marginBottom: "1.5rem" }}>Health Insights</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
             {[
               { title: "Daily Health Tip", text: "Drinking lukewarm water in the morning aids digestion and detoxifies your body.", icon: "💧", color: "#38bdf8" },
               { title: "Upcoming Checkup", text: "Your annual dental cleaning is due in 15 days. Book now for a healthy smile!", icon: "🦷", color: "#fb7185" },
             ].map((tip, i) => (
               <div key={i} style={{ padding: "1.25rem", background: `${tip.color}08`, border: `1px solid ${tip.color}20`, borderRadius: "1rem", position: "relative" }}>
                  <span style={{ position: "absolute", top: "1rem", right: "1rem", fontSize: "1.25rem" }}>{tip.icon}</span>
                  <h4 style={{ fontSize: "0.9rem", fontWeight: 700, color: tip.color, marginBottom: "0.4rem" }}>{tip.title}</h4>
                  <p style={{ fontSize: "0.85rem", color: "#94a3b8", lineHeight: 1.6 }}>{tip.text}</p>
               </div>
             ))}
          </div>
        </div>
      </div>

      {/* Review Modal */}
      {reviewTarget && (
        <ReviewModal
          isOpen={!!reviewTarget}
          appointmentId={reviewTarget.id}
          doctorName={reviewTarget.doctorName}
          onClose={() => setReviewTarget(null)}
          onSuccess={() => {
            // Optimistically update status or just refetch
            setReviewTarget(null);
            // In a real app we'd refetch or update state
          }}
        />
      )}
    </div>
  );
}
