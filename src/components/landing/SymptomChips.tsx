"use client";

interface Chip {
  label: string;
  icon: string;
  query: string;
}

const CHIPS: Chip[] = [
  { label: "Fever", icon: "🌡️", query: "I have high fever and body ache" },
  { label: "Chest Pain", icon: "❤️", query: "I have chest pain and shortness of breath" },
  { label: "Skin", icon: "🩺", query: "I have a skin rash and itching" },
  { label: "Mental Health", icon: "🧠", query: "I am feeling anxious and depressed" },
  { label: "Dental", icon: "🦷", query: "I have severe tooth pain" },
  { label: "Eye", icon: "👁️", query: "My eyes are red and painful" },
];

interface Props {
  onSelect: (query: string) => void;
}

export default function SymptomChips({ onSelect }: Props) {
  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        gap: "0.6rem",
        justifyContent: "center",
        marginTop: "1.25rem",
      }}
    >
      {CHIPS.map((chip) => (
        <button
          key={chip.label}
          id={`chip-${chip.label.toLowerCase().replace(" ", "-")}`}
          onClick={() => onSelect(chip.query)}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.4rem",
            padding: "0.4rem 1rem",
            background: "rgba(255, 255, 255, 0.05)",
            border: "1px solid rgba(255, 255, 255, 0.1)",
            borderRadius: "999px",
            color: "#94a3b8",
            fontSize: "0.85rem",
            cursor: "pointer",
            transition: "all 0.2s ease",
          }}
          onMouseEnter={(e) => {
            (e.target as HTMLButtonElement).style.borderColor =
              "rgba(41, 163, 245, 0.4)";
            (e.target as HTMLButtonElement).style.color = "#29a3f5";
            (e.target as HTMLButtonElement).style.background =
              "rgba(41, 163, 245, 0.08)";
          }}
          onMouseLeave={(e) => {
            (e.target as HTMLButtonElement).style.borderColor =
              "rgba(255, 255, 255, 0.1)";
            (e.target as HTMLButtonElement).style.color = "#94a3b8";
            (e.target as HTMLButtonElement).style.background =
              "rgba(255, 255, 255, 0.05)";
          }}
        >
          <span>{chip.icon}</span>
          {chip.label}
        </button>
      ))}
    </div>
  );
}
