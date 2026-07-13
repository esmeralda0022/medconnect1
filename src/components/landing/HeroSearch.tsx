"use client";
/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars */

import { useState, useRef, useCallback, useEffect } from "react";
import { Mic, MicOff, Search, Loader2, AlertCircle, ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";
import SymptomChips from "./SymptomChips";

interface SymptomAnalysis {
  symptoms: string[];
  urgency: string;
  specializations: string[];
  redFlags: string[];
}

const URGENCY_COLORS: Record<string, string> = {
  LOW: "#22c55e",
  MODERATE: "#f59e0b",
  HIGH: "#f97316",
  EMERGENCY: "#ef4444",
};

const URGENCY_LABELS: Record<string, string> = {
  LOW: "Non-urgent",
  MODERATE: "See doctor soon",
  HIGH: "See doctor today",
  EMERGENCY: "Emergency — Call 112",
};

export default function HeroSearch() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<SymptomAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  const startVoiceInput = useCallback(() => {
    if (!("webkitSpeechRecognition" in window) && !("SpeechRecognition" in window)) {
      setError("Voice input not supported in this browser.");
      return;
    }

    const SpeechRecognitionAPI =
      (window as Window).SpeechRecognition ||
      (window as Window).webkitSpeechRecognition;
    const recognition = new SpeechRecognitionAPI();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = "hi-IN";

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => {
      setIsListening(false);
      setError("Voice input failed. Please type your symptoms.");
    };
    recognition.onresult = (event: SpeechRecognitionEvent) => {
      const transcript = event.results[0][0].transcript;
      setQuery(transcript);
    };

    recognitionRef.current = recognition;
    recognition.start();
  }, []);

  const stopVoiceInput = useCallback(() => {
    recognitionRef.current?.stop();
    setIsListening(false);
  }, []);

  const handleAnalyze = useCallback(async (overrideQuery?: string) => {
    const q = overrideQuery ?? query;
    if (!q.trim() || isAnalyzing) return;
    setError(null);
    setResult(null);
    setIsAnalyzing(true);

    try {
      const response = await fetch("/api/ai/symptoms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ symptoms: q }),
      });

      const json = await response.json();

      if (!response.ok) {
        throw new Error(json.error || "Analysis failed");
      }

      setResult(json.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setIsAnalyzing(false);
    }
  }, [query, isAnalyzing]);

  // Handle chip selection — set query and auto-analyze
  const handleChipSelect = useCallback((chipQuery: string) => {
    setQuery(chipQuery);
    handleAnalyze(chipQuery);
  }, [handleAnalyze]);

  const handleViewDoctors = () => {
    if (!result) return;
    const spec = result.specializations[0];
    router.push(`/doctors?specialization=${encodeURIComponent(spec)}&q=${encodeURIComponent(query)}`);
  };

  const urgencyColor = result ? URGENCY_COLORS[result.urgency] ?? "#94a3b8" : "";

  return (
    <div style={{ width: "100%", maxWidth: "720px", margin: "0 auto" }}>
      {/* Search Input */}
      <div
        style={{
          display: "flex",
          gap: "0",
          background: "rgba(255,255,255,0.06)",
          borderRadius: "999px",
          border: "1px solid rgba(255,255,255,0.12)",
          padding: "6px 6px 6px 20px",
          backdropFilter: "blur(12px)",
          boxShadow: "0 4px 32px rgba(0,0,0,0.3)",
          alignItems: "center",
          transition: "border-color 0.2s",
        }}
      >
        <Search size={18} style={{ color: "#64748b", flexShrink: 0, marginRight: "10px" }} />
        <input
          id="symptom-search-input"
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleAnalyze()}
          placeholder="Describe your symptoms in any language…"
          style={{
            flex: 1,
            background: "transparent",
            border: "none",
            outline: "none",
            color: "#f0f6ff",
            fontSize: "1rem",
          }}
        />
        {/* Voice Button */}
        <button
          id="voice-input-btn"
          onClick={isListening ? stopVoiceInput : startVoiceInput}
          title={isListening ? "Stop listening" : "Voice input"}
          style={{
            width: "40px", height: "40px", borderRadius: "50%", border: "none",
            background: isListening ? "rgba(239, 68, 68, 0.2)" : "rgba(255,255,255,0.06)",
            color: isListening ? "#ef4444" : "#94a3b8",
            display: "flex", alignItems: "center", justifyContent: "center",
            cursor: "pointer", flexShrink: 0, marginRight: "6px",
            animation: isListening ? "pulse-glow 2s infinite" : "none",
            transition: "all 0.2s",
          }}
        >
          {isListening ? <MicOff size={16} /> : <Mic size={16} />}
        </button>

        {/* Analyze Button */}
        <button
          id="analyze-symptoms-btn"
          onClick={() => handleAnalyze()}
          disabled={!query.trim() || isAnalyzing}
          className="btn-primary"
          style={{ padding: "0.6rem 1.4rem", fontSize: "0.9rem", opacity: !query.trim() || isAnalyzing ? 0.6 : 1 }}
        >
          {isAnalyzing ? (
            <><Loader2 size={16} style={{ animation: "spin 1s linear infinite" }} /> Analyzing…</>
          ) : (
            "Find Doctor"
          )}
        </button>
      </div>

      {/* Symptom Chips */}
      <SymptomChips onSelect={handleChipSelect} />

      {/* Voice indicator */}
      {isListening && (
        <p style={{ textAlign: "center", marginTop: "0.75rem", color: "#ef4444", fontSize: "0.85rem", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.4rem" }}>
          <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#ef4444", display: "inline-block", animation: "pulse-glow 1s infinite" }} />
          Listening… speak your symptoms
        </p>
      )}

      {/* Error */}
      {error && (
        <div style={{ marginTop: "1rem", padding: "0.75rem 1rem", background: "rgba(239, 68, 68, 0.1)", border: "1px solid rgba(239, 68, 68, 0.3)", borderRadius: "0.75rem", color: "#fca5a5", display: "flex", gap: "0.5rem", alignItems: "center", fontSize: "0.9rem" }}>
          <AlertCircle size={16} />
          {error}
        </div>
      )}

      {/* Result Card */}
      {result && (
        <div
          style={{
            marginTop: "1.5rem", padding: "1.5rem",
            background: "rgba(17, 24, 39, 0.9)",
            border: `1px solid ${urgencyColor}40`,
            borderRadius: "1rem", backdropFilter: "blur(12px)",
            animation: "fade-up 0.4s ease forwards",
          }}
        >
          {/* Urgency Badge */}
          <div
            style={{
              display: "inline-flex", alignItems: "center", gap: "0.4rem",
              padding: "0.3rem 0.9rem", borderRadius: "999px",
              background: `${urgencyColor}20`, border: `1px solid ${urgencyColor}40`,
              color: urgencyColor, fontSize: "0.8rem", fontWeight: 600, marginBottom: "1rem",
            }}
          >
            {result.urgency === "EMERGENCY" ? "🚨" : "⚡"} {URGENCY_LABELS[result.urgency]}
          </div>

          {/* Specializations */}
          <p style={{ color: "#94a3b8", fontSize: "0.85rem", marginBottom: "0.5rem" }}>
            Recommended specialists:
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", marginBottom: "1rem" }}>
            {result.specializations.map((s) => (
              <span
                key={s}
                style={{
                  padding: "0.3rem 0.9rem", background: "rgba(41, 163, 245, 0.12)",
                  border: "1px solid rgba(41, 163, 245, 0.3)", borderRadius: "999px",
                  color: "#29a3f5", fontSize: "0.85rem", fontWeight: 500,
                }}
              >
                {s}
              </span>
            ))}
          </div>

          {/* Red Flags */}
          {result.redFlags.length > 0 && (
            <div style={{ padding: "0.75rem 1rem", background: "rgba(239, 68, 68, 0.08)", border: "1px solid rgba(239, 68, 68, 0.2)", borderRadius: "0.5rem", marginBottom: "1rem" }}>
              <p style={{ color: "#fca5a5", fontSize: "0.82rem", fontWeight: 600, marginBottom: "0.25rem" }}>⚠️ Warning signs</p>
              {result.redFlags.map((f) => (
                <p key={f} style={{ color: "#fca5a5", fontSize: "0.82rem" }}>• {f}</p>
              ))}
            </div>
          )}

          {/* CTA */}
          <button
            id="view-doctors-btn"
            onClick={handleViewDoctors}
            className="btn-primary"
            style={{ width: "100%", justifyContent: "center" }}
          >
            View {result.specializations[0]} Doctors <ArrowRight size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
