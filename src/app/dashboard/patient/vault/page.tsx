"use client";

import { useState, useEffect } from "react";
import { 
  FileText, 
  Calendar, 
  User as UserIcon, 
  Activity, 
  ChevronRight,
  ClipboardList,
  Printer,
  Loader2,
  Search
} from "lucide-react";
import Link from "next/link";
import HealthMetrics from "@/components/dashboard/HealthMetrics";

export default function HealthVaultPage() {
  const [records, setRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const fetchRecords = async () => {
      try {
        const res = await fetch("/api/records/patient");
        const { data } = await res.json();
        if (!res.ok) throw new Error("Failed to load health records");
        setRecords(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Error loading vault");
      } finally {
        setLoading(false);
      }
    };
    fetchRecords();
  }, []);

  const filteredRecords = records.filter(r => 
    r.diagnosis.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.doctor.user.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
     return (
       <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh", background: "#0f172a" }}>
         <Loader2 size={40} className="animate-spin" style={{ color: "#29a3f5" }} />
       </div>
     );
  }

  return (
    <div style={{ padding: "2rem", maxWidth: "1200px", margin: "0 auto" }}>
      <header style={{ marginBottom: "2.5rem" }}>
        <h1 style={{ fontSize: "2rem", fontWeight: 800, color: "white" }}>
          Your <span className="gradient-text">Health Vault</span>
        </h1>
        <p style={{ color: "#94a3b8", marginTop: "0.25rem" }}>
          A secure, longitudinal record of your medical journey.
        </p>
      </header>

      {/* Health Trends Visualization */}
      <section style={{ marginBottom: "4rem" }}>
        <h2 style={{ fontSize: "1.25rem", fontWeight: 700, color: "white", marginBottom: "1.5rem" }}>Health Trends</h2>
        <HealthMetrics />
      </section>

      {/* Search & Records */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
        <h2 style={{ fontSize: "1.25rem", fontWeight: 700, color: "white" }}>Timeline</h2>
        <div style={{ width: "350px", position: "relative" }}>
           <Search size={18} style={{ position: "absolute", left: "1rem", top: "50%", transform: "translateY(-50%)", color: "#64748b" }} />
           <input 
             type="text" 
             placeholder="Search diagnosis..." 
             value={searchQuery}
             onChange={(e) => setSearchQuery(e.target.value)}
             style={{ width: "100%", padding: "0.75rem 1rem 0.75rem 3rem", background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: "1rem", color: "white", outline: "none" }}
           />
        </div>
      </div>

      {filteredRecords.length === 0 ? (
        <div className="card" style={{ padding: "4rem", textAlign: "center", color: "#64748b" }}>
          <ClipboardList size={48} style={{ margin: "0 auto 1.5rem", opacity: 0.2 }} />
          <h3>No medical records found</h3>
          <p>Your records will appear here after your first consultation.</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          {filteredRecords.map((record) => (
            <div key={record.id} className="card record-card" style={{ padding: "1.5rem", position: "relative" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1rem" }}>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", marginBottom: "0.4rem" }}>
                    <Calendar size={14} style={{ color: "#29a3f5" }} />
                    <span style={{ fontSize: "0.8rem", color: "#94a3b8", fontWeight: 600 }}>
                      {new Date(record.createdAt).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })}
                    </span>
                  </div>
                  <h3 style={{ fontSize: "1.25rem", fontWeight: 700, color: "white" }}>{record.diagnosis}</h3>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginTop: "0.25rem" }}>
                    <UserIcon size={16} style={{ color: "#a78bfa" }} />
                    <span style={{ color: "#cbd5e1", fontSize: "0.9rem" }}>Dr. {record.doctor.user.name}</span>
                  </div>
                </div>
                <div style={{ display: "flex", gap: "0.75rem" }}>
                   <button className="btn-icon" title="Print/Download PDF">
                     <Printer size={18} />
                   </button>
                   <Link href={`/dashboard/patient/vault/${record.id}`} className="btn-primary" style={{ padding: "0.5rem 1rem", fontSize: "0.85rem", textDecoration: "none" }}>
                      View Full Record
                   </Link>
                </div>
              </div>

              {/* Vitals Summary */}
              {record.vitals && (
                <div style={{ display: "flex", gap: "1.5rem", padding: "1rem", background: "rgba(255,255,255,0.02)", borderRadius: "0.75rem", border: "1px solid rgba(255,255,255,0.03)" }}>
                   {(record.vitals as any)?.bp && (
                     <div>
                       <p style={{ fontSize: "0.7rem", color: "#64748b", textTransform: "uppercase", fontWeight: 700 }}>BP</p>
                       <p style={{ color: "white", fontWeight: 600 }}>{(record.vitals as any).bp}</p>
                     </div>
                   )}
                   {(record.vitals as any)?.pulse && (
                     <div>
                       <p style={{ fontSize: "0.7rem", color: "#64748b", textTransform: "uppercase", fontWeight: 700 }}>Pulse</p>
                       <p style={{ color: "white", fontWeight: 600 }}>{(record.vitals as any).pulse}</p>
                     </div>
                   )}
                   {(record.vitals as any)?.temp && (
                     <div>
                       <p style={{ fontSize: "0.7rem", color: "#64748b", textTransform: "uppercase", fontWeight: 700 }}>Temp</p>
                       <p style={{ color: "white", fontWeight: 600 }}>{(record.vitals as any).temp} °F</p>
                     </div>
                   )}
                   {(record.vitals as any)?.spo2 && (
                     <div>
                       <p style={{ fontSize: "0.7rem", color: "#64748b", textTransform: "uppercase", fontWeight: 700 }}>SpO2</p>
                       <p style={{ color: "white", fontWeight: 600 }}>{(record.vitals as any).spo2}%</p>
                     </div>
                   )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <style jsx>{`
        .record-card {
           transition: transform 0.2s, background 0.2s;
        }
        .record-card:hover {
           transform: translateX(4px);
           background: rgba(255,255,255,0.03);
        }
        .btn-icon {
           background: rgba(255,255,255,0.05);
           border: none;
           color: #94a3b8;
           padding: 0.6rem;
           border-radius: 0.75rem;
           cursor: pointer;
           display: flex;
           align-items: center;
           justify-content: center;
        }
        .btn-icon:hover {
           color: white;
           background: rgba(255,255,255,0.1);
        }
      `}</style>
    </div>
  );
}
