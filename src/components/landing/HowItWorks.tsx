const STEPS = [
  {
    step: "01",
    icon: "🗣️",
    title: "Describe Symptoms",
    description:
      "Type or speak your symptoms in any language — Hindi, English, Tamil, and more.",
  },
  {
    step: "02",
    icon: "🤖",
    title: "AI Matches You",
    description:
      "Our multi-model AI analyzes your symptoms and recommends the right specialist.",
  },
  {
    step: "03",
    icon: "📅",
    title: "Book Instantly",
    description:
      "Pick from verified doctors with live slot availability — no waiting.",
  },
  {
    step: "04",
    icon: "👨‍⚕️",
    title: "See the Doctor",
    description:
      "In-person or video consultation. Prescriptions delivered digitally.",
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" style={{ padding: "5rem 1.5rem" }}>
      <div style={{ maxWidth: "1100px", margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: "3rem" }}>
          <span
            style={{
              display: "inline-block",
              padding: "0.3rem 1rem",
              background: "rgba(41, 163, 245, 0.1)",
              border: "1px solid rgba(41, 163, 245, 0.3)",
              borderRadius: "999px",
              color: "#29a3f5",
              fontSize: "0.8rem",
              fontWeight: 600,
              marginBottom: "1rem",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            How It Works
          </span>
          <h2
            style={{
              fontSize: "clamp(1.75rem, 4vw, 2.5rem)",
              fontWeight: 700,
              color: "#f0f6ff",
              marginBottom: "0.75rem",
            }}
          >
            From symptom to doctor in{" "}
            <span className="gradient-text">60 seconds</span>
          </h2>
          <p style={{ color: "#94a3b8", fontSize: "1.05rem", maxWidth: "560px", margin: "0 auto" }}>
            No more searching through endless directories. Let AI guide you to
            the right specialist instantly.
          </p>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
            gap: "1.5rem",
          }}
        >
          {STEPS.map((step, i) => (
            <div
              key={step.step}
              className="card"
              style={{
                padding: "2rem 1.5rem",
                position: "relative",
                animationDelay: `${i * 0.1}s`,
              }}
            >
              {/* Step number */}
              <div
                style={{
                  fontSize: "0.7rem",
                  fontWeight: 700,
                  letterSpacing: "0.12em",
                  color: "rgba(41, 163, 245, 0.5)",
                  marginBottom: "1rem",
                }}
              >
                STEP {step.step}
              </div>

              {/* Icon */}
              <div
                style={{
                  width: "56px",
                  height: "56px",
                  borderRadius: "14px",
                  background: "rgba(41, 163, 245, 0.1)",
                  border: "1px solid rgba(41, 163, 245, 0.2)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "1.6rem",
                  marginBottom: "1.25rem",
                }}
              >
                {step.icon}
              </div>

              <h3
                style={{
                  fontSize: "1.1rem",
                  fontWeight: 600,
                  color: "#f0f6ff",
                  marginBottom: "0.5rem",
                }}
              >
                {step.title}
              </h3>
              <p style={{ color: "#94a3b8", fontSize: "0.9rem", lineHeight: 1.6 }}>
                {step.description}
              </p>

              {/* Connector line */}
              {i < STEPS.length - 1 && (
                <div
                  style={{
                    position: "absolute",
                    top: "50%",
                    right: "-0.75rem",
                    width: "1.5rem",
                    height: "2px",
                    background:
                      "linear-gradient(to right, rgba(41, 163, 245, 0.4), transparent)",
                    display: "none", // hidden on mobile
                  }}
                />
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
