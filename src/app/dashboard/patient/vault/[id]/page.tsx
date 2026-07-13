"use client";
/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars */

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { 
  ArrowLeft, 
  Printer, 
  Download, 
  Stethoscope, 
  User as UserIcon, 
  Calendar,
  Activity,
  FileText,
  Loader2,
  AlertCircle
} from "lucide-react";

export default function RecordDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [record, setRecord] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchRecord = async () => {
      try {
        const res = await fetch(`/api/records/${params.id}`);
        const { data } = await res.json();
        if (!res.ok) throw new Error("Record not found");
        setRecord(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Error loading record");
      } finally {
        setLoading(false);
      }
    };
    if (params.id) fetchRecord();
  }, [params.id]);

  if (loading) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh", background: "#0f172a" }}>
      <Loader2 size={40} className="animate-spin" style={{ color: "#29a3f5" }} />
    </div>
  );

  if (error || !record) return (
     <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100vh", background: "#0f172a", color: "white" }}>
       <AlertCircle size={48} style={{ color: "#ef4444", marginBottom: "1.5rem" }} />
       <h3>{error || "Record not available"}</h3>
       <button onClick={() => router.back()} className="btn-ghost" style={{ marginTop: "1rem" }}>
         <ArrowLeft size={18} /> Go Back
       </button>
     </div>
  );

  const vitals = (record.vitals as any) || {};
  const medications: any[] = Array.isArray(record.medications) ? record.medications : [];

  return (
    <div style={{ minHeight: "100vh", background: "#0f172a", padding: "2rem" }}>
      <header style={{ maxWidth: "800px", margin: "0 auto 2.5rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <button onClick={() => router.back()} className="btn-ghost" style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
           <ArrowLeft size={18} /> Back to Vault
        </button>
        <div style={{ display: "flex", gap: "0.75rem" }}>
           <button onClick={() => window.print()} className="btn-primary" style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <Printer size={16} /> Print Record
           </button>
        </div>
      </header>

      <main className="printable-record" style={{ maxWidth: "800px", margin: "0 auto", padding: "4rem", background: "white", borderRadius: "1.5rem", color: "#1e293b", boxShadow: "0 25px 50px -12px rgba(0,0,0,0.5)" }}>
        {/* Clinic Branding */}
        <div style={{ borderBottom: "2px solid #f1f5f9", paddingBottom: "2rem", marginBottom: "3rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
           <div>
             <h2 style={{ fontSize: "1.75rem", fontWeight: 800, color: "#29a3f5", margin: 0 }}>MedConnect</h2>
             <p style={{ fontSize: "0.9rem", color: "#64748b" }}>Virtual Health & Telemedicine Platform</p>
           </div>
           <div style={{ textAlign: "right" }}>
             <p style={{ fontWeight: 700 }}>Record ID: {record.id.slice(-8).toUpperCase()}</p>
             <p style={{ fontSize: "0.85rem", color: "#64748b" }}>Date: {new Date(record.createdAt).toLocaleDateString()}</p>
           </div>
        </div>

        {/* Doctor Info */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "3rem", marginBottom: "3rem" }}>
           <div style={{ padding: "1.5rem", background: "#f8fafc", borderRadius: "1rem" }}>
              <p style={{ fontSize: "0.7rem", color: "#94a3b8", textTransform: "uppercase", fontWeight: 700, marginBottom: "0.5rem" }}>Medical Professional</p>
              <h4 style={{ fontSize: "1.1rem", fontWeight: 750, color: "#0f172a", marginBottom: "0.25rem" }}>Dr. {record.doctor.user.name}</h4>
              <p style={{ fontSize: "0.85rem", color: "#64748b" }}>Registration: {record.doctor.registrationNumber || "N/A"}</p>
           </div>
           <div style={{ padding: "1.5rem", background: "#f8fafc", borderRadius: "1rem" }}>
              <p style={{ fontSize: "0.7rem", color: "#94a3b8", textTransform: "uppercase", fontWeight: 700, marginBottom: "0.5rem" }}>Patient</p>
              <h4 style={{ fontSize: "1.1rem", fontWeight: 750, color: "#0f172a", marginBottom: "0.25rem" }}>{record.patient.name}</h4>
              <p style={{ fontSize: "0.85rem", color: "#64748b" }}>Consultation ID: {record.appointmentId.slice(-6)}</p>
           </div>
        </div>

        {/* Vitals Summary */}
        <div style={{ marginBottom: "3rem" }}>
           <h3 style={{ fontSize: "1.1rem", fontWeight: 700, color: "#0f172a", marginBottom: "1.5rem", borderBottom: "1px solid #f1f5f9", paddingBottom: "0.5rem" }}>Clinical Vitals</h3>
           <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(100px, 1fr))", gap: "1.5rem" }}>
              <VitalsTile label="BP" value={vitals.bp || "N/A"} />
              <VitalsTile label="Pulse" value={vitals.pulse ? `${vitals.pulse} bpm` : "N/A"} />
              <VitalsTile label="Temp" value={vitals.temp ? `${vitals.temp} °F` : "N/A"} />
              <VitalsTile label="Weight" value={vitals.weight ? `${vitals.weight} kg` : "N/A"} />
           </div>
        </div>

        {/* Diagnosis & Findings */}
        <div style={{ marginBottom: "3rem" }}>
           <h3 style={{ fontSize: "1.1rem", fontWeight: 700, color: "#0f172a", marginBottom: "1rem", borderBottom: "1px solid #f1f5f9", paddingBottom: "0.5rem" }}>Clinical Diagnosis</h3>
           <p style={{ fontSize: "1.1rem", color: "#334155", lineHeight: "1.6" }}>{record.diagnosis}</p>
        </div>

        {/* Prescribed Medications */}
        <div style={{ marginBottom: "3rem" }}>
           <h3 style={{ fontSize: "1.1rem", fontWeight: 700, color: "#0f172a", marginBottom: "1.5rem", borderBottom: "1px solid #f1f5f9", paddingBottom: "0.5rem" }}>Prescribed Medications</h3>
           <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              {medications.length === 0 ? <p style={{ color: "#94a3b8" }}>No medications prescribed.</p> : medications.map((med: any, i: number) => (
                <div key={i} style={{ padding: "1.25rem", border: "1px solid #e2e8f0", borderRadius: "1rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                   <div>
                     <h4 style={{ fontSize: "1rem", fontWeight: 700, color: "#0f172a" }}>{med.name}</h4>
                     <p style={{ fontSize: "0.85rem", color: "#64748b" }}>{med.dosage} · {med.frequency}</p>
                   </div>
                   <div style={{ textAlign: "right" }}>
                      <p style={{ fontSize: "0.9rem", fontWeight: 600 }}>Duration: {med.duration}</p>
                   </div>
                </div>
              ))}
           </div>
        </div>

        {/* Instructions */}
        <div style={{ marginBottom: "3rem" }}>
           <h3 style={{ fontSize: "1.1rem", fontWeight: 700, color: "#0f172a", marginBottom: "1rem", borderBottom: "1px solid #f1f5f9", paddingBottom: "0.5rem" }}>Instructions</h3>
           <p style={{ color: "#475569", lineHeight: "1.6" }}>{record.instructions || "No specific instructions provided."}</p>
        </div>

        {/* Footer Signature */}
        <div style={{ marginTop: "5rem", paddingTop: "2.5rem", borderTop: "2px dashed #f1f5f9", display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
           <div>
             <p style={{ fontSize: "0.6rem", color: "#94a3b8", maxWidth: "300px" }}>
               This is a digitally generated medical record from MedConnect. It is electronically signed by the registered medical practitioner.
             </p>
           </div>
           <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: "1.5rem", fontFamily: "'Brush Script MT', cursive", color: "#64748b" }}>Dr. {record.doctor.user.name}</div>
              <div style={{ width: "200px", borderBottom: "1px solid #e2e8f0", margin: "0.5rem 0" }}></div>
              <p style={{ fontSize: "0.7rem", fontWeight: 700, textTransform: "uppercase", color: "#94a3b8" }}>Digital Signature</p>
           </div>
        </div>
      </main>

      <style jsx>{`
        @media print {
          body { background: white !important; }
          .btn-ghost, .btn-primary { display: none !important; }
          .printable-record { 
            box-shadow: none !important; 
            margin: 0 !important; 
            width: 100% !important; 
            max-width: none !important;
            padding: 2cm !important;
          }
        }
      `}</style>
    </div>
  );
}

function VitalsTile({ label, value }: { label: string, value: string }) {
  return (
    <div style={{ textAlign: "center" }}>
       <p style={{ fontSize: "0.7rem", color: "#94a3b8", textTransform: "uppercase", fontWeight: 700, marginBottom: "0.25rem" }}>{label}</p>
       <p style={{ fontSize: "1rem", fontWeight: 700, color: "#1e293b" }}>{value}</p>
    </div>
  );
}
