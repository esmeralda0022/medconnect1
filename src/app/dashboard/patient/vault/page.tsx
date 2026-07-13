"use client";
/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars */

import { useState, useEffect } from "react";
import { 
  Calendar, 
  User as UserIcon, 
  ClipboardList,
  Printer,
  Loader2,
  Search,
  Upload,
  FileText,
  Download,
  Image as ImageIcon
} from "lucide-react";
import Link from "next/link";
import HealthMetrics from "@/components/dashboard/HealthMetrics";
import DocumentUploadModal from "@/components/dashboard/DocumentUploadModal";

export default function HealthVaultPage() {
  const [timeline, setTimeline] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isUploadOpen, setIsUploadOpen] = useState(false);

  const fetchRecords = async () => {
    setLoading(true);
    try {
      const [resRecords, resDocs] = await Promise.all([
        fetch("/api/records/patient"),
        fetch("/api/records/documents")
      ]);

      if (!resRecords.ok) throw new Error("Failed to load health records");
      if (!resDocs.ok) throw new Error("Failed to load documents");

      const { data: recordsData } = await resRecords.json();
      const { data: docsData } = await resDocs.json();

      const merged = [
        ...recordsData.map((r: any) => ({ ...r, _type: "RECORD", _date: r.createdAt })),
        ...docsData.map((d: any) => ({ ...d, _type: "DOCUMENT", _date: d.date }))
      ];

      merged.sort((a, b) => new Date(b._date).getTime() - new Date(a._date).getTime());
      setTimeline(merged);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error loading vault");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecords();
  }, []);

  const filteredTimeline = timeline.filter(item => {
    const query = searchQuery.toLowerCase();
    if (item._type === "RECORD") {
      return item.diagnosis?.toLowerCase().includes(query) || item.doctor?.user?.name?.toLowerCase().includes(query);
    } else {
      return item.title?.toLowerCase().includes(query) || item.type?.toLowerCase().includes(query);
    }
  });

  if (loading && timeline.length === 0) {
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

      {/* Search & Timeline Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem", flexWrap: "wrap", gap: "1rem" }}>
        <h2 style={{ fontSize: "1.25rem", fontWeight: 700, color: "white" }}>Timeline</h2>
        
        <div style={{ display: "flex", gap: "1rem", flex: 1, justifyContent: "flex-end", minWidth: "300px" }}>
          <div style={{ width: "100%", maxWidth: "350px", position: "relative" }}>
             <Search size={18} style={{ position: "absolute", left: "1rem", top: "50%", transform: "translateY(-50%)", color: "#64748b" }} />
             <input 
               type="text" 
               placeholder="Search diagnosis or document..." 
               value={searchQuery}
               onChange={(e) => setSearchQuery(e.target.value)}
               style={{ width: "100%", padding: "0.75rem 1rem 0.75rem 3rem", background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: "1rem", color: "white", outline: "none" }}
             />
          </div>
          <button 
            onClick={() => setIsUploadOpen(true)}
            style={{
              padding: "0.75rem 1.5rem", background: "linear-gradient(135deg, #29a3f5, #a78bfa)",
              color: "white", fontWeight: 600, border: "none", borderRadius: "1rem", cursor: "pointer",
              display: "flex", alignItems: "center", gap: "0.5rem", whiteSpace: "nowrap"
            }}
          >
            <Upload size={18} />
            Upload Document
          </button>
        </div>
      </div>

      {filteredTimeline.length === 0 ? (
        <div className="card" style={{ padding: "4rem", textAlign: "center", color: "#64748b" }}>
          <ClipboardList size={48} style={{ margin: "0 auto 1.5rem", opacity: 0.2 }} />
          <h3>No records found</h3>
          <p>Upload a document or complete a consultation to build your vault.</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          {filteredTimeline.map((item) => {
            if (item._type === "RECORD") {
              const record = item;
              return (
                <div key={`rec-${record.id}`} className="card record-card" style={{ padding: "1.5rem", position: "relative" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1rem" }}>
                    <div>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", marginBottom: "0.4rem" }}>
                        <Calendar size={14} style={{ color: "#29a3f5" }} />
                        <span style={{ fontSize: "0.8rem", color: "#94a3b8", fontWeight: 600 }}>
                          {new Date(record._date).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })}
                        </span>
                        <span style={{ fontSize: "0.7rem", padding: "0.2rem 0.5rem", background: "rgba(41, 163, 245, 0.1)", color: "#29a3f5", borderRadius: "1rem", fontWeight: 600 }}>
                          CONSULTATION
                        </span>
                      </div>
                      <h3 style={{ fontSize: "1.25rem", fontWeight: 700, color: "white" }}>{record.diagnosis}</h3>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginTop: "0.25rem" }}>
                        <UserIcon size={16} style={{ color: "#a78bfa" }} />
                        <span style={{ color: "#cbd5e1", fontSize: "0.9rem" }}>Dr. {record.doctor.user.name}</span>
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: "0.75rem" }}>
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
                    </div>
                  )}
                </div>
              );
            } else {
              const doc = item;
              const isPdf = doc.fileUrl.endsWith(".pdf");
              return (
                <div key={`doc-${doc.id}`} className="card record-card" style={{ padding: "1.5rem", position: "relative" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", marginBottom: "0.4rem" }}>
                        <Calendar size={14} style={{ color: "#a78bfa" }} />
                        <span style={{ fontSize: "0.8rem", color: "#94a3b8", fontWeight: 600 }}>
                          {new Date(doc._date).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })}
                        </span>
                        <span style={{ fontSize: "0.7rem", padding: "0.2rem 0.5rem", background: "rgba(167, 139, 250, 0.1)", color: "#a78bfa", borderRadius: "1rem", fontWeight: 600 }}>
                          {doc.type.replace("_", " ")}
                        </span>
                      </div>
                      <h3 style={{ fontSize: "1.25rem", fontWeight: 700, color: "white", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                        {isPdf ? <FileText size={20} style={{ color: "#ef4444" }}/> : <ImageIcon size={20} style={{ color: "#3b82f6" }}/>}
                        {doc.title}
                      </h3>
                      {doc.notes && (
                        <p style={{ color: "#cbd5e1", fontSize: "0.9rem", marginTop: "0.5rem", maxWidth: "800px" }}>{doc.notes}</p>
                      )}
                    </div>
                    <div style={{ display: "flex", gap: "0.75rem" }}>
                       <a href={doc.fileUrl} target="_blank" rel="noopener noreferrer" className="btn-icon" title="Download Document">
                         <Download size={18} />
                       </a>
                    </div>
                  </div>
                </div>
              );
            }
          })}
        </div>
      )}

      <DocumentUploadModal 
        isOpen={isUploadOpen} 
        onClose={() => setIsUploadOpen(false)} 
        onUploadSuccess={fetchRecords} 
      />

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
           text-decoration: none;
        }
        .btn-icon:hover {
           color: white;
           background: rgba(255,255,255,0.1);
        }
      `}</style>
    </div>
  );
}
