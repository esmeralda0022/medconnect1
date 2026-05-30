"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Loader2 } from "lucide-react";

export default function SocialAuth() {
  const [isLoading, setIsLoading] = useState(false);
  const supabase = createClient();

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/api/auth/callback`,
        },
      });
      if (error) throw error;
    } catch (error) {
      console.error("Google login failed:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <button
      onClick={handleGoogleLogin}
      disabled={isLoading}
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "0.75rem",
        width: "100%",
        padding: "0.75rem",
        background: "white",
        color: "#111827",
        borderRadius: "0.75rem",
        border: "none",
        fontWeight: 600,
        fontSize: "0.9rem",
        cursor: "pointer",
        transition: "opacity 0.2s",
      }}
    >
      {isLoading ? (
        <Loader2 className="animate-spin" size={18} />
      ) : (
        <>
          <img
            src="https://www.google.com/favicon.ico"
            alt="Google"
            style={{ width: "18px", height: "18px" }}
          />
          Continue with Google
        </>
      )}
    </button>
  );
}
