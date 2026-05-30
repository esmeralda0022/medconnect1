const STATS = [
  { value: "10,000+", label: "Verified Doctors", icon: "👨‍⚕️" },
  { value: "4.8★", label: "Average Rating", icon: "⭐" },
  { value: "500+", label: "Hospitals Listed", icon: "🏥" },
  { value: "60s", label: "Avg Booking Time", icon: "⚡" },
];

export default function TrustSignals() {
  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        gap: "2rem",
        justifyContent: "center",
        padding: "1.5rem 1.5rem 0",
      }}
    >
      {STATS.map((stat) => (
        <div
          key={stat.label}
          style={{
            textAlign: "center",
            minWidth: "120px",
          }}
        >
          <div style={{ fontSize: "1.2rem", marginBottom: "0.25rem" }}>
            {stat.icon}
          </div>
          <div
            style={{
              fontSize: "1.6rem",
              fontWeight: 800,
              letterSpacing: "-0.02em",
              background: "linear-gradient(135deg, #29a3f5, #a78bfa)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            {stat.value}
          </div>
          <div style={{ fontSize: "0.82rem", color: "#64748b", marginTop: "0.15rem" }}>
            {stat.label}
          </div>
        </div>
      ))}
    </div>
  );
}
