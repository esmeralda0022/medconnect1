"use client";

import { useEffect, useRef, useState } from "react";
import { JitsiMeeting } from "@jitsi/react-sdk";
import { Loader2 } from "lucide-react";

function VideoRoom({ roomId, role }: { roomId: string, role: "host" | "guest" }) {
  const [isLoaded, setIsLoaded] = useState(false);

  // We prefix the roomId to make it unique across all Jitsi users globally
  const roomName = `MedConnectConsultation_${roomId.replace(/-/g, "")}`;

  return (
    <div style={{ position: "relative", width: "100%", height: "600px", background: "#020617", borderRadius: "1.5rem", overflow: "hidden", border: "1px solid rgba(255,255,255,0.05)", boxShadow: "0 25px 50px -12px rgba(0,0,0,0.5)" }}>
      {!isLoaded && (
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.5)", zIndex: 10 }}>
          <Loader2 size={32} className="animate-spin" style={{ color: "#29a3f5" }} />
          <p style={{ marginTop: "1rem", color: "#94a3b8" }}>Connecting to secure video room...</p>
        </div>
      )}
      
      <div style={{ width: "100%", height: "100%", opacity: isLoaded ? 1 : 0, transition: "opacity 0.5s" }}>
        <JitsiMeeting
          domain="jitsi.riot.im"
          roomName={roomName}
          configOverwrite={{
            startWithAudioMuted: false,
            startWithVideoMuted: false,
            startScreenSharing: false,
            enableEmailInStats: false,
          }}
          interfaceConfigOverwrite={{
            DISABLE_JOIN_LEAVE_NOTIFICATIONS: true,
            SHOW_CHROME_EXTENSION_BANNER: false,
          }}
          userInfo={{
            displayName: role === "host" ? "Doctor" : "Patient",
            email: role === "host" ? "doctor@medconnect.com" : "patient@medconnect.com",
          }}
          onApiReady={(externalApi) => {
            setIsLoaded(true);
            // You can attach listeners to externalApi if needed
            // e.g. externalApi.addListener('videoConferenceLeft', () => { ... })
          }}
          getIFrameRef={(iframeRef) => {
            iframeRef.style.height = '100%';
            iframeRef.style.width = '100%';
            iframeRef.style.border = 'none';
          }}
        />
      </div>
    </div>
  );
}

export default VideoRoom;
