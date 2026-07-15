"use client";
/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars */

import { useState, useEffect, useCallback } from "react";
import { 
  Calendar as CalendarIcon, 
  Clock, 
  Plus, 
  Trash2, 
  Loader2, 
  Upload
} from "lucide-react";
import * as XLSX from 'xlsx';

interface Slot {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  isAvailable: boolean;
}

export default function SlotManager({ doctorId: _doctorId }: { doctorId?: string }) {
  const [slots, setSlots] = useState<Slot[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form state
  const [newDate, setNewDate] = useState(new Date().toISOString().split("T")[0]);
  const [newStartTime, setNewStartTime] = useState("09:00");
  const [newEndTime, setNewEndTime] = useState("09:30");

  const fetchSlots = useCallback(async () => {
    setIsLoading(true);
    try {
      const qs = _doctorId ? `?doctorId=${_doctorId}` : `?doctorId=me`;
      const response = await fetch(`/api/slots${qs}`); 
      const json = await response.json();
      if (!response.ok) throw new Error(json.error || "Failed to fetch slots");
      setSlots(json.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load slots");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSlots();
  }, [fetchSlots]);

  const handleAddSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setError(null);

    try {
      const response = await fetch("/api/slots", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date: newDate,
          slots: [{ startTime: newStartTime, endTime: newEndTime }],
          doctorId: _doctorId
        }),
      });

      const json = await response.json();
      if (!response.ok) throw new Error(json.error || "Failed to add slot");
      
      await fetchSlots();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add slot");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteSlot = async (id: string) => {
    if (!confirm("Are you sure you want to delete this slot?")) return;
    
    try {
      const response = await fetch(`/api/slots?id=${id}`, { method: "DELETE" });
      if (!response.ok) throw new Error("Failed to delete");
      setSlots(prev => prev.filter(s => s.id !== id));
    } catch (err) {
      alert("Could not delete slot. It might be already booked.");
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsLoading(true);

    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const data = evt.target?.result;
        const wb = XLSX.read(data, { type: 'array' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const rows = XLSX.utils.sheet_to_json(ws);
        
        const parsedSlots = rows.map((row: any) => {
          let dateStr = row.Date || row.date;
          if (typeof dateStr === 'number') {
             const date = new Date((dateStr - (25567 + 1)) * 86400 * 1000);
             dateStr = date.toISOString().split("T")[0];
          }
          
          return {
            date: dateStr,
            startTime: String(row.StartTime || row.startTime || row["Start Time"]),
            endTime: String(row.EndTime || row.endTime || row["End Time"]),
            duration: Number(row.Duration || row.duration || 30),
            doctorId: _doctorId
          };
        });

        if (!parsedSlots.length || !parsedSlots[0].date || !parsedSlots[0].startTime) {
          throw new Error("Invalid format. Please use columns: Date, StartTime, EndTime, Duration");
        }

        const response = await fetch("/api/slots/upload", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(parsedSlots)
        });
        const json = await response.json();
        if (!response.ok) throw new Error(json.error);
        
        alert(json.message);
        fetchSlots();
      } catch (err) {
        alert("Failed to upload: " + (err instanceof Error ? err.message : "Invalid file"));
        setIsLoading(false);
      }
    };
    reader.readAsArrayBuffer(file);
    e.target.value = '';
  };

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "2rem" }}>
      {/* Create Slot Form */}
      <div className="card" style={{ padding: "1.5rem", height: "fit-content" }}>
        <h3 style={{ fontSize: "1.1rem", fontWeight: 700, color: "white", marginBottom: "1.5rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <Plus size={20} style={{ color: "var(--color-brand-500)" }} /> Add Availability Slot
        </h3>

        <form onSubmit={handleAddSlot} style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <label style={{ fontSize: "0.85rem", fontWeight: 600, color: "#64748b" }}>Date</label>
            <input 
              type="date" 
              value={newDate}
              onChange={(e) => setNewDate(e.target.value)}
              required
              className="form-input" 
            />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              <label style={{ fontSize: "0.85rem", fontWeight: 600, color: "#64748b" }}>Start Time</label>
              <input 
                type="time" 
                value={newStartTime}
                onChange={(e) => setNewStartTime(e.target.value)}
                required
                className="form-input" 
              />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              <label style={{ fontSize: "0.85rem", fontWeight: 600, color: "#64748b" }}>End Time</label>
              <input 
                type="time" 
                value={newEndTime}
                onChange={(e) => setNewEndTime(e.target.value)}
                required
                className="form-input" 
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={isSaving} 
            className="btn-primary" 
            style={{ marginTop: "0.5rem", width: "100%", justifyContent: "center" }}
          >
            {isSaving ? <Loader2 className="animate-spin" /> : "Create Slot"}
          </button>
        </form>

        <hr style={{ margin: "2rem 0", borderColor: "rgba(255,255,255,0.1)" }} />

        <h3 style={{ fontSize: "1.1rem", fontWeight: 700, color: "white", marginBottom: "1.5rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <Upload size={20} style={{ color: "var(--color-brand-500)" }} /> Bulk Upload Roster
        </h3>
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <p style={{ fontSize: "0.85rem", color: "#94a3b8" }}>
            Upload an Excel (.xlsx) or CSV file with columns: <br/>
            <code style={{ background: "rgba(255,255,255,0.1)", padding: "2px 6px", borderRadius: "4px" }}>Date, StartTime, EndTime, Duration</code>
          </p>
          <div style={{ display: "flex", gap: "1rem" }}>
            <label style={{ 
              display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem",
              padding: "1rem", border: "1px dashed rgba(255,255,255,0.3)", borderRadius: "0.5rem",
              cursor: "pointer", color: "white", fontSize: "0.9rem", fontWeight: 600,
              background: "rgba(255,255,255,0.02)", transition: "all 0.2s", flex: 1
            }} className="hover:bg-white/5">
              <Upload size={16} /> Choose Excel File
              <input 
                type="file" 
                accept=".xlsx,.xls,.csv" 
                onChange={handleFileUpload} 
                style={{ display: "none" }} 
              />
            </label>
            <a 
              href="/templates/roster_template.csv" 
              download 
              style={{ 
                display: "flex", alignItems: "center", justifyContent: "center",
                padding: "1rem", borderRadius: "0.5rem", background: "rgba(41, 163, 245, 0.1)",
                color: "#29a3f5", fontSize: "0.85rem", fontWeight: 600, textDecoration: "none",
                border: "1px solid rgba(41, 163, 245, 0.2)"
              }}
            >
              Download Template
            </a>
          </div>
        </div>
      </div>

      {/* Slots List */}
      <div className="card" style={{ padding: "1.5rem" }}>
        <h3 style={{ fontSize: "1.1rem", fontWeight: 700, color: "white", marginBottom: "1.5rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <CalendarIcon size={20} style={{ color: "#a78bfa" }} /> Your Upcoming Slots
        </h3>

        {isLoading ? (
          <div style={{ display: "flex", justifyContent: "center", padding: "2rem" }}>
            <Loader2 className="animate-spin" style={{ color: "#29a3f5" }} />
          </div>
        ) : slots.length === 0 ? (
          <div style={{ textAlign: "center", padding: "3rem 1rem", color: "#64748b" }}>
            <Clock size={32} style={{ margin: "0 auto 1rem", opacity: 0.3 }} />
            <p style={{ fontSize: "0.9rem" }}>No slots created yet. Add your first availability on the left.</p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", maxHeight: "400px", overflowY: "auto", paddingRight: "0.5rem" }}>
            {slots.map((slot) => (
              <div 
                key={slot.id} 
                style={{ 
                  display: "flex", alignItems: "center", justifyContent: "space-between", 
                  padding: "0.85rem 1rem", background: "rgba(255,255,255,0.03)", 
                  borderRadius: "0.75rem", border: "1px solid rgba(255,255,255,0.06)" 
                }}
              >
                <div>
                  <p style={{ fontSize: "0.9rem", fontWeight: 600, color: "white" }}>
                    {new Date(slot.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                  </p>
                  <p style={{ fontSize: "0.8rem", color: "#94a3b8" }}>
                    {slot.startTime} - {slot.endTime}
                  </p>
                </div>
                
                <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                  <span style={{ 
                    fontSize: "0.7rem", fontWeight: 700, padding: "0.2rem 0.6rem", 
                    borderRadius: "999px", background: slot.isAvailable ? "rgba(34, 197, 94, 0.1)" : "rgba(239, 68, 68, 0.1)",
                    color: slot.isAvailable ? "#22c55e" : "#ef4444"
                  }}>
                    {slot.isAvailable ? "Available" : "Booked"}
                  </span>
                  
                  {slot.isAvailable && (
                    <button 
                      onClick={() => handleDeleteSlot(slot.id)}
                      style={{ background: "none", border: "none", color: "#475569", cursor: "pointer", padding: "4px" }}
                      title="Delete slot"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <style jsx>{`
        .form-input {
          width: 100%;
          padding: 0.75rem 1rem;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 0.5rem;
          color: white;
          outline: none;
          transition: all 0.2s;
        }
        .form-input:focus {
          border-color: #29a3f5;
          background: rgba(255,255,255,0.06);
        }
      `}</style>
    </div>
  );
}
