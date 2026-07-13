"use client";

import { useState } from "react";
import { Plus, Trash2, Save, Loader2, ClipboardCheck } from "lucide-react";

interface Medication {
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
}

interface EncounterFormProps {
  appointmentId: string;
  onSuccess?: () => void;
}

export default function EncounterForm({ appointmentId, onSuccess }: EncounterFormProps) {
  const [isSaving, setIsSaving] = useState(false);
  const [vitals, setVitals] = useState({
    bp: "",
    pulse: "",
    weight: "",
    temp: "",
    spo2: ""
  });
  const [diagnosis, setDiagnosis] = useState("");
  const [medications, setMedications] = useState<Medication[]>([
    { name: "", dosage: "", frequency: "", duration: "" }
  ]);
  const [instructions, setInstructions] = useState("");

  const addMedication = () => {
    setMedications([...medications, { name: "", dosage: "", frequency: "", duration: "" }]);
  };

  const removeMedication = (index: number) => {
    setMedications(medications.filter((_, i) => i !== index));
  };

  const updateMedication = (index: number, field: keyof Medication, value: string) => {
    const updated = [...medications];
    updated[index][field] = value;
    setMedications(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      const response = await fetch("/api/medical-records", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          appointmentId,
          vitals,
          diagnosis,
          medications,
          instructions
        }),
      });

      if (!response.ok) throw new Error("Failed to save record");
      
      if (onSuccess) onSuccess();
      alert("Medical Record Saved Successfully!");
    } catch (error) {
      console.error(error);
      alert("Error saving record. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="encounter-form">
      {/* Vitals Section */}
      <section className="form-section">
        <h3 className="section-title"><ClipboardCheck size={18} /> Vitals</h3>
        <div className="vitals-grid">
          <div className="input-group">
            <label>BP (mmHg)</label>
            <input type="text" value={vitals.bp} onChange={(e) => setVitals({...vitals, bp: e.target.value})} placeholder="120/80" />
          </div>
          <div className="input-group">
            <label>Pulse (bpm)</label>
            <input type="text" value={vitals.pulse} onChange={(e) => setVitals({...vitals, pulse: e.target.value})} placeholder="72" />
          </div>
          <div className="input-group">
            <label>Temp (°F)</label>
            <input type="text" value={vitals.temp} onChange={(e) => setVitals({...vitals, temp: e.target.value})} placeholder="98.6" />
          </div>
          <div className="input-group">
            <label>Weight (kg)</label>
            <input type="text" value={vitals.weight} onChange={(e) => setVitals({...vitals, weight: e.target.value})} placeholder="70" />
          </div>
        </div>
      </section>

      {/* Diagnosis Section */}
      <section className="form-section">
        <h3 className="section-title">Diagnosis</h3>
        <textarea 
          value={diagnosis} 
          onChange={(e) => setDiagnosis(e.target.value)} 
          placeholder="Enter primary diagnosis..." 
          required 
          className="form-textarea"
        />
      </section>

      {/* Medications Section */}
      <section className="form-section">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
          <h3 className="section-title">Medications</h3>
          <button type="button" onClick={addMedication} className="btn-add">
            <Plus size={16} /> Add 
          </button>
        </div>
        
        <div className="medication-list">
          {medications.map((med, i) => (
            <div key={i} className="medication-row">
              <input type="text" placeholder="Medicine Name" value={med.name} onChange={(e) => updateMedication(i, "name", e.target.value)} required />
              <input type="text" placeholder="500mg" value={med.dosage} onChange={(e) => updateMedication(i, "dosage", e.target.value)} />
              <input type="text" placeholder="1-0-1" value={med.frequency} onChange={(e) => updateMedication(i, "frequency", e.target.value)} />
              <input type="text" placeholder="5 Days" value={med.duration} onChange={(e) => updateMedication(i, "duration", e.target.value)} />
              <button type="button" onClick={() => removeMedication(i)} className="btn-remove">
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>

      </section>

      {/* Instructions */}
      <section className="form-section">
        <h3 className="section-title">Patient Instructions</h3>
        <textarea 
          value={instructions} 
          onChange={(e) => setInstructions(e.target.value)} 
          placeholder="E.g., Take after meals, Bed rest for 2 days..." 
          className="form-textarea"
        />
      </section>

      <button type="submit" disabled={isSaving} className="btn-submit">
        {isSaving ? <Loader2 className="animate-spin" /> : <><Save size={18} /> Complete & Save Record</>}
      </button>

      <style jsx>{`
        .encounter-form {
          display: flex;
          flex-direction: column;
          gap: 2rem;
          background: rgba(255,255,255,0.02);
          padding: 2rem;
          border-radius: 1.5rem;
          border: 1px solid rgba(255,255,255,0.05);
        }
        .form-section {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }
        .section-title {
          font-size: 1rem;
          font-weight: 700;
          color: white;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin: 0;
        }
        .vitals-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
          gap: 1rem;
        }
        .input-group label {
          display: block;
          font-size: 0.75rem;
          color: #94a3b8;
          margin-bottom: 0.4rem;
        }
        .input-group input, .form-textarea, .medication-row input {
          width: 100%;
          padding: 0.75rem;
          background: rgba(0,0,0,0.2);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 0.5rem;
          color: white;
        }
        .form-textarea { min-height: 100px; resize: vertical; }
        .medication-row {
          display: grid;
          grid-template-columns: 2fr 1fr 1fr 1fr auto;
          gap: 0.75rem;
          margin-bottom: 1rem;
        }
        .btn-add {
          display: flex;
          align-items: center;
          gap: 0.4rem;
          background: rgba(41, 163, 245, 0.1);
          color: #29a3f5;
          border: none;
          padding: 0.4rem 0.8rem;
          border-radius: 0.5rem;
          font-size: 0.85rem;
          cursor: pointer;
        }
        .btn-remove {
          background: none;
          border: none;
          color: #ef4444;
          cursor: pointer;
        }
        .btn-submit {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.75rem;
          background: #29a3f5;
          color: white;
          border: none;
          padding: 1rem;
          border-radius: 0.75rem;
          font-weight: 700;
          cursor: pointer;
          transition: transform 0.2s;
        }
        .btn-submit:hover { transform: translateY(-2px); }
      `}</style>
    </form>
  );
}
