"use client";

import React from "react";

export default function AIBanner() {
  return (
    <div
      style={{
        background: "linear-gradient(135deg, rgba(41, 163, 245, 0.1), rgba(167, 139, 250, 0.1))",
        border: "1px solid rgba(41, 163, 245, 0.2)",
        borderRadius: "1rem",
        padding: "1.5rem 2rem",
        marginBottom: "2rem",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "1.5rem",
      }}
    >
      <div>
        <h2
          style={{
            fontSize: "1.25rem",
            fontWeight: 700,
            color: "#f0f6ff",
            marginBottom: "0.4rem",
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
          }}
        >
          ✨ Not sure who to see?
        </h2>
        <p
          style={{
            color: "#94a3b8",
            fontSize: "0.95rem",
            maxWidth: "600px",
            lineHeight: "1.5",
          }}
        >
          Use our AI Symptom Checker to describe how you&apos;re feeling. We&apos;ll
          analyze your symptoms and instantly recommend the right specialization.
        </p>
      </div>
      <button
        onClick={() => {
          const chatBtn = document.getElementById("ai-chat-fab");
          if (chatBtn) chatBtn.click();
        }}
        style={{
          padding: "0.75rem 1.5rem",
          background: "linear-gradient(135deg, #29a3f5, #a78bfa)",
          color: "white",
          fontWeight: 700,
          border: "none",
          borderRadius: "0.75rem",
          cursor: "pointer",
          boxShadow: "0 4px 14px 0 rgba(41, 163, 245, 0.39)",
          transition: "all 0.2s ease",
        }}
        onMouseOver={(e) =>
          (e.currentTarget.style.transform = "translateY(-2px)")
        }
        onMouseOut={(e) => (e.currentTarget.style.transform = "none")}
      >
        Start Symptom Checker
      </button>
    </div>
  );
}
