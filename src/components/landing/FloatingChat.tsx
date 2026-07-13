"use client";
/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars */

import { useChat } from "@ai-sdk/react";
import { useState, useRef, useEffect } from "react";
import { MessageCircle, X, Send, User, Bot, Loader2, ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";

export default function FloatingChat() {
  const [isOpen, setIsOpen] = useState(false);
  const { messages, input, handleInputChange, handleSubmit, isLoading } = useChat(({
    api: "/api/ai/chat",
    onFinish: (message: any) => {
      // Check for tool calls (recommendations)
      if (message.toolInvocations) {
        const toolCall = message.toolInvocations.find(
          (t: any) => t.toolName === "recommend_specialist" && t.state === "result"
        );
        if (toolCall && toolCall.state === "result") {
          const { specialization } = toolCall.result as any;
          // Redirect after short delay
          setTimeout(() => {
            router.push(`/doctors?specialization=${encodeURIComponent(specialization)}`);
          }, 2000);
        }
      }
    },
  } as any)) as any;

  const router = useRouter();
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  return (
    <div style={{ position: "fixed", bottom: "2rem", right: "2rem", zIndex: 1000 }}>
      {/* ─── Toggle Button ─────────────────────────────────────────────────── */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          style={{
            width: "60px", height: "60px", borderRadius: "50%",
            background: "linear-gradient(135deg, #29a3f5, #a78bfa)",
            color: "white", border: "none", cursor: "pointer",
            boxShadow: "0 8px 32px rgba(41, 163, 245, 0.4)",
            display: "flex", alignItems: "center", justifyContent: "center",
            transition: "transform 0.2s",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.05)")}
          onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
        >
          <MessageCircle size={28} />
        </button>
      )}

      {/* ─── Chat Window ───────────────────────────────────────────────────── */}
      {isOpen && (
        <div
          style={{
            width: "380px", height: "520px", display: "flex", flexDirection: "column",
            background: "rgba(17, 24, 39, 0.95)", backdropFilter: "blur(20px)",
            border: "1px solid rgba(255, 255, 255, 0.1)",
            borderRadius: "1.25rem", boxShadow: "0 24px 64px rgba(0,0,0,0.5)",
            overflow: "hidden", animation: "fade-up 0.3s ease forwards",
          }}
        >
          {/* Header */}
          <div
            style={{
              padding: "1rem 1.25rem", borderBottom: "1px solid rgba(255,255,255,0.08)",
              display: "flex", alignItems: "center", justifyContent: "space-between",
              background: "rgba(255, 255, 255, 0.05)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
              <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#22c55e" }} />
              <span style={{ fontSize: "0.9rem", fontWeight: 700, color: "#f0f6ff" }}>MedConnect Assistant</span>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              style={{ background: "transparent", border: "none", color: "#64748b", cursor: "pointer" }}
            >
              <X size={18} />
            </button>
          </div>

          {/* Messages */}
          <div
            ref={scrollRef}
            style={{ flex: 1, padding: "1.25rem", overflowY: "auto", display: "flex", flexDirection: "column", gap: "1rem" }}
          >
            {messages.length === 0 && (
              <div style={{ textAlign: "center", marginTop: "2rem" }}>
                <Bot size={32} style={{ color: "#29a3f5", marginBottom: "0.75rem" }} />
                <p style={{ color: "#f0f6ff", fontSize: "0.95rem", fontWeight: 600 }}>Hello! How can I help today?</p>
                <p style={{ color: "#64748b", fontSize: "0.8rem", marginTop: "0.25rem" }}>Describe your symptoms for a specialist recommendation.</p>
              </div>
            )}

            {messages.map((m: any) => (
              <div
                key={m.id}
                style={{
                  alignSelf: m.role === "user" ? "flex-end" : "flex-start",
                  maxWidth: "85%",
                }}
              >
                <div
                  style={{
                    padding: "0.75rem 1rem", borderRadius: "1rem",
                    background: m.role === "user" ? "#29a3f5" : "rgba(255,255,255,0.06)",
                    color: m.role === "user" ? "white" : "#e2e8f0",
                    fontSize: "0.88rem", lineHeight: 1.5,
                    borderTopRightRadius: m.role === "user" ? "0.25rem" : "1rem",
                    borderTopLeftRadius: m.role === "user" ? "1rem" : "0.25rem",
                  }}
                >
                  {m.content}
                </div>
                {/* Tool call UI */}
                {m.toolInvocations?.map((ti: any) => (
                  ti.toolName === 'recommend_specialist' && ti.state === 'result' && (
                    <div
                      key={ti.toolCallId}
                      style={{
                        marginTop: "0.5rem", padding: "1rem",
                        background: "rgba(34, 197, 94, 0.1)", border: "1px solid rgba(34,197,94,0.3)",
                        borderRadius: "0.75rem", color: "#22c55e",
                        fontSize: "0.85rem", animation: "fade-in 0.3s ease",
                      }}
                    >
                      <p style={{ fontWeight: 700, marginBottom: "0.25rem" }}>Recommended Specialist</p>
                      <p style={{ color: "#f0f6ff", marginBottom: "0.75rem" }}>
                        We recommend seeing a **{ti.result.specialization}**. Urgency: **{ti.result.urgency}**.
                      </p>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", fontSize: "0.8rem", fontWeight: 600 }}>
                        Redirecting to search... <ArrowRight size={14} />
                      </div>
                    </div>
                  )
                ))}
              </div>
            ))}
            {isLoading && (
              <div style={{ alignSelf: "flex-start", display: "flex", gap: "0.4rem" }}>
                <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#64748b", animation: "pulse-glow 1s infinite" }} />
                <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#64748b", animation: "pulse-glow 1s infinite 0.2s" }} />
                <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#64748b", animation: "pulse-glow 1s infinite 0.4s" }} />
              </div>
            )}
          </div>

          {/* Input */}
          <form
            onSubmit={handleSubmit}
            style={{ padding: "1rem", borderTop: "1px solid rgba(255,255,255,0.08)", background: "rgba(17, 24, 39, 0.5)" }}
          >
            <div
              style={{
                display: "flex", gap: "0.5rem", alignItems: "center",
                background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: "0.75rem", padding: "0.5rem 0.8rem",
              }}
            >
              <input
                value={input}
                onChange={handleInputChange}
                placeholder="Talk to MedConnect AI..."
                style={{
                  flex: 1, background: "transparent", border: "none",
                  color: "white", outline: "none", fontSize: "0.875rem",
                }}
              />
              <button
                type="submit"
                disabled={!(input || "").trim() || isLoading}
                style={{
                  background: "transparent", border: "none", color: "#29a3f5",
                  cursor: "pointer", display: "flex", alignItems: "center",
                }}
              >
                <Send size={18} />
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
