"use client";
/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars */

import React, { useState } from "react";
import { X, Upload, File, Loader2 } from "lucide-react";

interface DocumentUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUploadSuccess: () => void;
}

export default function DocumentUploadModal({ isOpen, onClose, onUploadSuccess }: DocumentUploadModalProps) {
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [type, setType] = useState("LAB_REPORT");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !title) {
      setError("Please provide a file and a title.");
      return;
    }

    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("title", title);
    formData.append("type", type);
    formData.append("date", date);
    if (notes) formData.append("notes", notes);

    try {
      const res = await fetch("/api/records/documents", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to upload document");
      }

      onUploadSuccess();
      onClose();
      // Reset state
      setFile(null);
      setTitle("");
      setNotes("");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      position: "fixed",
      top: 0, left: 0, right: 0, bottom: 0,
      background: "rgba(0,0,0,0.6)",
      backdropFilter: "blur(4px)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 1000,
      padding: "1rem"
    }}>
      <div style={{
        background: "#0f172a",
        border: "1px solid rgba(255,255,255,0.1)",
        borderRadius: "1rem",
        width: "100%",
        maxWidth: "500px",
        padding: "2rem",
        position: "relative"
      }}>
        <button 
          onClick={onClose}
          style={{ position: "absolute", top: "1.5rem", right: "1.5rem", background: "none", border: "none", color: "#64748b", cursor: "pointer" }}
        >
          <X size={24} />
        </button>

        <h2 style={{ fontSize: "1.5rem", fontWeight: 700, color: "white", marginBottom: "1.5rem" }}>
          Upload Document
        </h2>

        {error && (
          <div style={{ background: "rgba(239, 68, 68, 0.1)", color: "#ef4444", padding: "1rem", borderRadius: "0.5rem", marginBottom: "1.5rem", fontSize: "0.9rem" }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
          
          <div style={{
            border: "2px dashed rgba(255,255,255,0.1)",
            borderRadius: "0.75rem",
            padding: "2rem",
            textAlign: "center",
            cursor: "pointer",
            background: "rgba(255,255,255,0.02)",
            position: "relative"
          }}>
            <input 
              type="file" 
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", opacity: 0, cursor: "pointer" }}
              accept=".pdf,.png,.jpg,.jpeg"
            />
            {file ? (
              <div style={{ color: "#29a3f5", display: "flex", flexDirection: "column", alignItems: "center", gap: "0.5rem" }}>
                <File size={32} />
                <span style={{ fontWeight: 600 }}>{file.name}</span>
                <span style={{ fontSize: "0.8rem", color: "#64748b" }}>{(file.size / 1024 / 1024).toFixed(2)} MB</span>
              </div>
            ) : (
              <div style={{ color: "#94a3b8", display: "flex", flexDirection: "column", alignItems: "center", gap: "0.5rem" }}>
                <Upload size={32} style={{ marginBottom: "0.5rem", opacity: 0.5 }} />
                <span>Drag & drop or click to upload</span>
                <span style={{ fontSize: "0.8rem", opacity: 0.7 }}>PDF, PNG, JPG (max 10MB)</span>
              </div>
            )}
          </div>

          <div>
            <label style={{ display: "block", marginBottom: "0.5rem", color: "#cbd5e1", fontSize: "0.9rem" }}>Document Title</label>
            <input 
              type="text" 
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Blood Test Results"
              className="form-input"
              style={{ width: "100%", padding: "0.75rem", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "0.5rem", color: "white" }}
            />
          </div>

          <div style={{ display: "flex", gap: "1rem" }}>
            <div style={{ flex: 1 }}>
              <label style={{ display: "block", marginBottom: "0.5rem", color: "#cbd5e1", fontSize: "0.9rem" }}>Type</label>
              <select 
                value={type}
                onChange={(e) => setType(e.target.value)}
                style={{ width: "100%", padding: "0.75rem", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "0.5rem", color: "white" }}
              >
                <option value="LAB_REPORT" style={{ background: "#0f172a" }}>Lab Report</option>
                <option value="PRESCRIPTION" style={{ background: "#0f172a" }}>Prescription</option>
                <option value="SCAN" style={{ background: "#0f172a" }}>Scan / X-Ray</option>
                <option value="OTHER" style={{ background: "#0f172a" }}>Other</option>
              </select>
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ display: "block", marginBottom: "0.5rem", color: "#cbd5e1", fontSize: "0.9rem" }}>Date</label>
              <input 
                type="date" 
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                style={{ width: "100%", padding: "0.75rem", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "0.5rem", color: "white" }}
              />
            </div>
          </div>

          <div>
            <label style={{ display: "block", marginBottom: "0.5rem", color: "#cbd5e1", fontSize: "0.9rem" }}>Notes (Optional)</label>
            <textarea 
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              style={{ width: "100%", padding: "0.75rem", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "0.5rem", color: "white", resize: "none" }}
            />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            style={{ 
              width: "100%", padding: "1rem", marginTop: "0.5rem",
              background: "linear-gradient(135deg, #29a3f5, #a78bfa)", 
              color: "white", fontWeight: 700, border: "none", borderRadius: "0.5rem", 
              cursor: loading ? "not-allowed" : "pointer",
              opacity: loading ? 0.7 : 1,
              display: "flex", justifyContent: "center", alignItems: "center", gap: "0.5rem"
            }}
          >
            {loading ? <Loader2 size={18} className="animate-spin" /> : <Upload size={18} />}
            {loading ? "Uploading..." : "Upload Document"}
          </button>
        </form>
      </div>
    </div>
  );
}
