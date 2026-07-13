"use client";

import { useEffect } from "react";
import { 
  useHMSActions, 
  useHMSStore, 
  selectIsConnectedToRoom, 
  selectVideoTrackByPeerID, 
  selectLocalPeer,
  selectPeers,
  selectIsLocalAudioEnabled,
  selectIsLocalVideoEnabled
} from "@100mslive/react-sdk";

import { Video, VideoOff, Mic, MicOff, PhoneOff, Loader2 } from "lucide-react";

function VideoRoom({ roomId, role }: { roomId: string, role: "host" | "guest" }) {
  const hmsActions = useHMSActions();
  const isConnected = useHMSStore(selectIsConnectedToRoom);
  const localPeer = useHMSStore(selectLocalPeer);

  useEffect(() => {
    const joinRoom = async () => {
      try {
        const response = await fetch("/api/consultations/get-token", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ roomId, role }),
        });
        const { data: { token } } = await response.json();
        
        await hmsActions.join({ 
          authToken: token, 
          userName: role === "host" ? "Doctor" : "Patient" 
        });
      } catch (error) {
        console.error("Failed to join room", error);
      }
    };


    if (roomId && !isConnected) {
      joinRoom();
    }

    return () => {
      if (isConnected) hmsActions.leave();
    };
  }, [roomId, role, isConnected, hmsActions]);

  const peers = useHMSStore(selectPeers);

  if (!isConnected) {
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "400px", background: "rgba(0,0,0,0.5)", borderRadius: "1rem" }}>
        <Loader2 size={32} className="animate-spin" style={{ color: "#29a3f5" }} />
        <p style={{ marginTop: "1rem", color: "#94a3b8" }}>Joining meeting...</p>
      </div>
    );
  }

  const remotePeer = peers.find(p => !p.isLocal);

  return (
    <div style={{ position: "relative", width: "100%", height: "600px", background: "#020617", borderRadius: "1.5rem", overflow: "hidden", border: "1px solid rgba(255,255,255,0.05)", boxShadow: "0 25px 50px -12px rgba(0,0,0,0.5)" }}>
      {/* REMOTE VIDEO (DOCTOR) */}
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
         {remotePeer ? (
           <VideoTile peer={remotePeer} isLocal={false} />
         ) : (
           <div style={{ textAlign: "center", animation: "pulse 2s infinite" }}>
             <div style={{ width: "80px", height: "80px", borderRadius: "50%", background: "rgba(41,163,245,0.1)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 1rem" }}>
               <VideoOff size={32} style={{ color: "#29a3f5" }} />
             </div>
             <p style={{ color: "#94a3b8", fontSize: "0.9rem" }}>Waiting for Doctor to join...</p>
           </div>
         )}
      </div>

      {/* LOCAL VIDEO (PATIENT) - PiP */}
      <div 
        style={{ 
          position: "absolute", bottom: "1.5rem", right: "1.5rem", 
          width: "200px", height: "150px", background: "#1e293b", 
          borderRadius: "1rem", border: "2px solid rgba(255,255,255,0.1)", 
          overflow: "hidden", boxShadow: "0 10px 15px -3px rgba(0,0,0,0.4)",
          zIndex: 10
        }}
      >
         <VideoTile peer={localPeer || null} isLocal={true} />
      </div>

      {/* CONTROLS */}
      <div 
        style={{ 
          position: "absolute", bottom: "2rem", left: "50%", transform: "translateX(-50%)", 
          display: "flex", gap: "1.25rem", padding: "1rem 2rem", 
          background: "rgba(15,23,42,0.8)", backdropFilter: "blur(12px)", 
          borderRadius: "3rem", border: "1px solid rgba(255,255,255,0.1)",
          zIndex: 20
        }}
      >
         <MediaControlToggle type="mic" />
         <MediaControlToggle type="video" />
         <button 
           onClick={() => hmsActions.leave()}
           className="btn-danger"
           style={{ background: "#ef4444", border: "none", color: "white", padding: "0.6rem 1.5rem", borderRadius: "999px", display: "flex", alignItems: "center", gap: "0.6rem", fontWeight: 700, fontSize: "0.9rem", cursor: "pointer" }}
         >
            <PhoneOff size={18} /> End Consultation
         </button>
      </div>
    </div>
  );
}

function VideoTile({ peer, isLocal }: { peer: { id?: string; name?: string; isLocal?: boolean } | null, isLocal: boolean }) {
  const hmsActions = useHMSActions();
  const videoTrack = useHMSStore(selectVideoTrackByPeerID(peer?.id || ""));
  const videoRef = (el: HTMLVideoElement | null) => {
    if (el && videoTrack) {
      hmsActions.attachVideo(videoTrack.id, el);
    }
  };

  return (
    <div style={{ width: "100%", height: "100%", position: "relative" }}>
      <video
        ref={videoRef}
        autoPlay
        muted={isLocal}
        playsInline
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
      />
      {!videoTrack && (
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "#1e293b" }}>
          <span style={{ color: "#64748b", fontSize: "0.8rem" }}>{isLocal ? "Camer Off" : "Video Off"}</span>
        </div>
      )}
      <div style={{ position: "absolute", bottom: "0.5rem", left: "0.75rem", padding: "2px 8px", background: "rgba(0,0,0,0.5)", borderRadius: "4px", fontSize: "0.7rem", color: "white" }}>
        {isLocal ? "You" : peer?.name}
      </div>
    </div>
  );
}

function MediaControlToggle({ type }: { type: "mic" | "video" }) {
  const hmsActions = useHMSActions();
  const isEnabled = useHMSStore(type === "mic" ? selectIsLocalAudioEnabled : selectIsLocalVideoEnabled);
  const Icon = type === "mic" ? (isEnabled ? Mic : MicOff) : (isEnabled ? Video : VideoOff);

  return (
    <button 
      onClick={() => type === "mic" ? hmsActions.setLocalAudioEnabled(!isEnabled) : hmsActions.setLocalVideoEnabled(!isEnabled)}
      style={{ 
        width: "44px", height: "44px", borderRadius: "50%", 
        background: isEnabled ? "rgba(255,255,255,0.05)" : "#ef4444", 
        border: "1px solid rgba(255,255,255,0.1)", 
        color: "white", display: "flex", alignItems: "center", justifyContent: "center",
        cursor: "pointer", transition: "all 0.2s"
      }}
    >
      <Icon size={20} />
    </button>
  );
}


export default VideoRoom;
