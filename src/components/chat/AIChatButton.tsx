/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useRef, useEffect } from "react";

import { useRouter } from "next/navigation";
import { 
  MessageSquare, 
  X, 
  Send, 
  Loader2, 
  Sparkles, 
  Bot,
  User
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useChat } from "@ai-sdk/react";

export default function AIChatButton() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { messages, input, handleInputChange, handleSubmit, isLoading } = useChat(({
    api: "/api/ai/chat",
    onFinish: (message: any) => {
      // Check for tool results in invocations
      const toolCall = message.toolInvocations?.find(
        (t: any) => t.toolName === "recommendSpecialist" && t.state === "result"
      );
      if (toolCall && toolCall.state === "result") {
        const { specialization } = toolCall.result as any;
        setTimeout(() => {
          router.push(`/doctors?specialization=${encodeURIComponent(specialization)}`);
        }, 3000);
      }
    }
  } as any)) as any;



  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  return (
    <>
      {/* FAB */}
      <motion.button
        id="ai-chat-fab"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        style={{
          position: "fixed", bottom: "2rem", right: "2rem",
          width: "60px", height: "60px", borderRadius: "50%",
          background: "linear-gradient(135deg, #29a3f5, #a78bfa)",
          color: "white", display: "flex", alignItems: "center", justifyContent: "center",
          boxShadow: "0 8px 32px rgba(41, 163, 245, 0.4)",
          border: "none", cursor: "pointer", zIndex: 1000,
        }}
      >
        <AnimatePresence mode="wait">
          {isOpen ? <X key="close" size={28} /> : <MessageSquare key="open" size={28} />}
        </AnimatePresence>
      </motion.button>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            style={{
              position: "fixed", bottom: "6rem", right: "2rem",
              width: "400px", height: "600px", maxWidth: "calc(100vw - 4rem)",
              background: "rgba(10, 15, 30, 0.95)",
              backdropFilter: "blur(20px)",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: "1.5rem",
              display: "flex", flexDirection: "column",
              boxShadow: "0 12px 48px rgba(0,0,0,0.5)",
              zIndex: 999, overflow: "hidden"
            }}
          >
            {/* Header */}
            <div style={{ padding: "1.25rem", background: "rgba(255,255,255,0.03)", borderBottom: "1px solid rgba(255,255,255,0.06)", display: "flex", alignItems: "center", gap: "0.75rem" }}>
               <div style={{ width: "36px", height: "36px", borderRadius: "50%", background: "rgba(41, 163, 245, 0.15)", display: "flex", alignItems: "center", justifyContent: "center", color: "#29a3f5" }}>
                  <Sparkles size={18} />
               </div>
               <div>
                  <h3 style={{ fontSize: "0.95rem", fontWeight: 700, color: "white" }}>MedConnect AI</h3>
                  <p style={{ fontSize: "0.75rem", color: "#64748b" }}>Ask me anything about your health</p>
               </div>
            </div>

            {/* Messages Area */}
            <div 
              ref={scrollRef}
              style={{ flex: 1, padding: "1.5rem", overflowY: "auto", display: "flex", flexDirection: "column", gap: "1rem" }}
            >
              {messages.length === 0 && (
                <div style={{ textAlign: "center", padding: "2rem 1rem", color: "#64748b" }}>
                  <Bot size={40} style={{ margin: "0 auto 1rem", opacity: 0.3 }} />
                  <p style={{ fontSize: "0.9rem" }}>Welcome! I am your personal health assistant. How can I help you today?</p>
                </div>
              )}
              
              {messages.map((m: any) => (
                <div 
                  key={m.id} 
                  style={{ 
                    alignSelf: m.role === "user" ? "flex-end" : "flex-start",
                    maxWidth: "85%",
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.4rem"
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", alignSelf: m.role === "user" ? "flex-end" : "flex-start" }}>
                    {m.role === "assistant" ? <Sparkles size={12} style={{ color: "#29a3f5" }} /> : <User size={12} style={{ color: "#94a3b8" }} />}
                    <span style={{ fontSize: "0.65rem", fontWeight: 700, color: m.role === "user" ? "#94a3b8" : "#29a3f5", textTransform: "uppercase" }}>
                      {m.role === "user" ? "You" : "MedConnect AI"}
                    </span>
                  </div>
                  <div style={{ 
                    padding: "0.85rem 1rem", 
                    borderRadius: "1rem", 
                    fontSize: "0.9rem",
                    lineHeight: 1.5,
                    background: m.role === "user" ? "var(--color-brand-500)" : "rgba(255,255,255,0.06)",
                    color: m.role === "user" ? "white" : "#cbd5e1",
                    borderTopRightRadius: m.role === "user" ? "0.25rem" : "1rem",
                    borderTopLeftRadius: m.role === "assistant" ? "0.25rem" : "1rem",
                  }}>
                    {m.content}
                  </div>
                </div>
              ))}

              {isLoading && (
                <div style={{ alignSelf: "flex-start", display: "flex", alignItems: "center", gap: "0.5rem", padding: "0.85rem 1rem", background: "rgba(255,255,255,0.03)", borderRadius: "1rem", color: "#64748b" }}>
                  <Loader2 size={16} className="animate-spin" />
                  <span style={{ fontSize: "0.85rem" }}>MedConnect is thinking…</span>
                </div>
              )}
            </div>

            {/* Input Area */}
            <form 
              onSubmit={handleSubmit}
              style={{ padding: "1.25rem", background: "rgba(255,255,255,0.02)", borderTop: "1px solid rgba(255,255,255,0.06)" }}
            >
              <div style={{ 
                display: "flex", gap: "0.5rem", 
                background: "rgba(255,255,255,0.05)", 
                borderRadius: "0.75rem", padding: "0.4rem 0.4rem 0.4rem 1rem",
                border: "1px solid rgba(255,255,255,0.1)"
              }}>
                <input 
                  value={input}
                  onChange={handleInputChange}
                  placeholder="Type your message…"
                  autoFocus
                  style={{ flex: 1, background: "transparent", border: "none", outline: "none", color: "white", fontSize: "0.9rem" }}
                />
                <button 
                  type="submit" 
                  disabled={!(input || "").trim() || isLoading}
                  style={{ 
                    width: "36px", height: "36px", borderRadius: "0.5rem", 
                    background: (input || "").trim() ? "var(--color-brand-500)" : "rgba(255,255,255,0.1)",
                    color: "white", border: "none", display: "flex", alignItems: "center", justifyContent: "center",
                    cursor: "pointer", transition: "all 0.2s"
                  }}
                >
                  <Send size={18} />
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
