"use client";
import Link from "next/link";

import { useState } from "react";
import { Star, MapPin, Clock, IndianRupee, Shield, Calendar, Phone, Video } from "lucide-react";
import BookingModal from "@/components/booking/BookingModal";

interface Slot {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  duration: number;
}

interface Review {
  id: string;
  rating: number;
  comment?: string;
  authorName: string;
  createdAt: string;
}

interface Doctor {
  id: string;
  name: string;
  avatar?: string;
  specializations: string[];
  qualifications: string[];
  languages: string[];
  experience: number;
  about?: string;
  consultationFee: number;
  videoConsultFee?: number;
  city?: string;
  state?: string;
  rating: number;
  totalReviews: number;
  totalAppointments: number;
  isVerified: boolean;
  slots: Slot[];
  reviews: Review[];
}

function formatDate(iso: string) {
  const d = new Date(iso);
  const today = new Date();
  const tomorrow = new Date();
  tomorrow.setDate(today.getDate() + 1);
  if (d.toDateString() === today.toDateString()) return "Today";
  if (d.toDateString() === tomorrow.toDateString()) return "Tomorrow";
  return d.toLocaleDateString("en-IN", { weekday: "short", month: "short", day: "numeric" });
}

// Group slots by date
function groupSlotsByDate(slots: Slot[]) {
  const groups: Record<string, Slot[]> = {};
  slots.forEach((slot) => {
    const key = formatDate(slot.date);
    if (!groups[key]) groups[key] = [];
    groups[key].push(slot);
  });
  return groups;
}

export default function DoctorProfile({ doctor }: { doctor: Doctor }) {
  const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [consultType, setConsultType] = useState<"IN_PERSON" | "VIDEO">("IN_PERSON");

  const initials = doctor.name.split(" ").slice(-2).map((n) => n[0]).join("");
  const slotsByDate = groupSlotsByDate(doctor.slots);
  const dates = Object.keys(slotsByDate);

  const handleSelectSlot = (slot: Slot) => {
    setSelectedSlot(slot);
    setBookingOpen(true);
  };

  return (
    <div style={{ minHeight: "100vh", background: "var(--color-surface)" }}>
      {/* Breadcrumb */}
      <div
        style={{
          background: "rgba(17,24,39,0.8)",
          borderBottom: "1px solid rgba(255,255,255,0.06)",
          padding: "1rem 2rem",
          display: "flex",
          gap: "0.5rem",
          fontSize: "0.85rem",
          color: "#64748b",
        }}
      >
        <Link href="/" style={{ color: "#64748b", textDecoration: "none" }}>🩺 MedConnect</Link>
        <span>/</span>
        <Link href="/doctors" style={{ color: "#64748b", textDecoration: "none" }}>Doctors</Link>
        <span>/</span>
        <span style={{ color: "#94a3b8" }}>Dr. {doctor.name}</span>
      </div>

      <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "2rem 1.5rem" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: "2rem", alignItems: "start" }}>

          {/* Left column */}
          <div>
            {/* Doctor header card */}
            <div className="card" style={{ padding: "2rem", marginBottom: "1.5rem" }}>
              <div style={{ display: "flex", gap: "1.5rem", alignItems: "flex-start" }}>
                {/* Avatar */}
                <div
                  style={{
                    width: "88px",
                    height: "88px",
                    borderRadius: "50%",
                    background: "linear-gradient(135deg, #1068b1, #a78bfa)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "2rem",
                    fontWeight: 700,
                    color: "white",
                    flexShrink: 0,
                    position: "relative",
                  }}
                >
                  {doctor.avatar ? (
                    <img src={doctor.avatar} alt={doctor.name} style={{ width: "100%", height: "100%", borderRadius: "50%", objectFit: "cover" }} />
                  ) : initials}
                  {doctor.isVerified && (
                    <span
                      style={{
                        position: "absolute", bottom: 2, right: 2,
                        width: "22px", height: "22px",
                        background: "#22c55e", borderRadius: "50%",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        fontSize: "0.75rem", border: "2px solid var(--color-surface-card)",
                      }}
                    >✓</span>
                  )}
                </div>

                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                    <h1 style={{ fontSize: "1.5rem", fontWeight: 800, color: "#f0f6ff" }}>
                      Dr. {doctor.name}
                    </h1>
                    {doctor.isVerified && (
                      <span style={{
                        display: "inline-flex", alignItems: "center", gap: "0.25rem",
                        padding: "0.2rem 0.6rem", borderRadius: "999px",
                        background: "rgba(34,197,94,0.1)", border: "1px solid rgba(34,197,94,0.3)",
                        color: "#22c55e", fontSize: "0.72rem", fontWeight: 600,
                      }}>
                        <Shield size={10} /> Verified
                      </span>
                    )}
                  </div>
                  <p style={{ color: "#29a3f5", fontSize: "0.9rem", fontWeight: 500, marginTop: "0.25rem" }}>
                    {doctor.specializations.join(" · ")}
                  </p>
                  <p style={{ color: "#64748b", fontSize: "0.85rem", marginTop: "0.2rem" }}>
                    {doctor.qualifications.join(", ")} · {doctor.experience} years experience
                  </p>

                  {/* Stats */}
                  <div style={{ display: "flex", gap: "1.5rem", marginTop: "1rem", flexWrap: "wrap" }}>
                    {[
                      { icon: Star, value: doctor.rating.toFixed(1), sub: `${doctor.totalReviews} reviews`, color: "#f59e0b" },
                      { icon: Clock, value: `${doctor.experience}y`, sub: "Experience", color: "#29a3f5" },
                      { icon: Calendar, value: doctor.totalAppointments.toString(), sub: "Patients", color: "#a78bfa" },
                    ].map((stat) => (
                      <div key={stat.sub} style={{ textAlign: "center" }}>
                        <div style={{ fontSize: "1.2rem", fontWeight: 800, color: stat.color }}>{stat.value}</div>
                        <div style={{ fontSize: "0.72rem", color: "#64748b" }}>{stat.sub}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Location & languages */}
              <div style={{ display: "flex", gap: "1rem", marginTop: "1.25rem", flexWrap: "wrap" }}>
                {doctor.city && (
                  <span style={{ display: "flex", alignItems: "center", gap: "0.3rem", color: "#64748b", fontSize: "0.83rem" }}>
                    <MapPin size={13} /> {doctor.city}{doctor.state ? `, ${doctor.state}` : ""}
                  </span>
                )}
                <span style={{ display: "flex", alignItems: "center", gap: "0.3rem", color: "#64748b", fontSize: "0.83rem" }}>
                  🌐 {doctor.languages.join(", ")}
                </span>
              </div>
            </div>

            {/* About */}
            {doctor.about && (
              <div className="card" style={{ padding: "1.5rem", marginBottom: "1.5rem" }}>
                <h2 style={{ fontSize: "1rem", fontWeight: 700, color: "#f0f6ff", marginBottom: "0.75rem" }}>About</h2>
                <p style={{ color: "#94a3b8", fontSize: "0.9rem", lineHeight: 1.7 }}>{doctor.about}</p>
              </div>
            )}

            {/* Reviews */}
            {doctor.reviews.length > 0 && (
              <div className="card" style={{ padding: "1.5rem" }}>
                <h2 style={{ fontSize: "1rem", fontWeight: 700, color: "#f0f6ff", marginBottom: "1rem" }}>
                  Patient Reviews
                </h2>
                <div style={{ display: "grid", gap: "1rem" }}>
                  {doctor.reviews.map((r) => (
                    <div
                      key={r.id}
                      style={{
                        padding: "1rem",
                        background: "rgba(255,255,255,0.03)",
                        borderRadius: "0.75rem",
                        border: "1px solid rgba(255,255,255,0.06)",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.5rem" }}>
                        <span style={{ fontWeight: 600, color: "#f0f6ff", fontSize: "0.875rem" }}>{r.authorName}</span>
                        <div style={{ display: "flex", gap: "2px" }}>
                          {[1,2,3,4,5].map((s) => (
                            <span key={s} style={{ color: s <= r.rating ? "#f59e0b" : "#374151", fontSize: "0.75rem" }}>★</span>
                          ))}
                        </div>
                      </div>
                      {r.comment && <p style={{ color: "#94a3b8", fontSize: "0.85rem", lineHeight: 1.6 }}>{r.comment}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right column — Booking */}
          <div style={{ position: "sticky", top: "5rem" }}>
            <div className="card" style={{ padding: "1.5rem" }}>
              {/* Consultation type toggle */}
              <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1.25rem" }}>
                {(["IN_PERSON", "VIDEO"] as const).map((type) => (
                  <button
                    key={type}
                    id={`consult-type-${type.toLowerCase()}`}
                    onClick={() => setConsultType(type)}
                    style={{
                      flex: 1, padding: "0.6rem",
                      background: consultType === type ? "rgba(41,163,245,0.15)" : "transparent",
                      border: `1px solid ${consultType === type ? "rgba(41,163,245,0.5)" : "rgba(255,255,255,0.08)"}`,
                      borderRadius: "0.5rem",
                      color: consultType === type ? "#29a3f5" : "#64748b",
                      fontSize: "0.8rem",
                      cursor: "pointer",
                      display: "flex", alignItems: "center", justifyContent: "center", gap: "0.3rem",
                    }}
                  >
                    {type === "IN_PERSON" ? <><Phone size={12} /> In-person</> : <><Video size={12} /> Video</>}
                  </button>
                ))}
              </div>

              {/* Fee */}
              <div
                style={{
                  display: "flex", alignItems: "center", justifyContent: "space-between",
                  padding: "0.75rem 1rem",
                  background: "rgba(255,255,255,0.03)",
                  borderRadius: "0.5rem",
                  marginBottom: "1.25rem",
                }}
              >
                <span style={{ color: "#94a3b8", fontSize: "0.85rem" }}>Consultation fee</span>
                <span style={{ display: "flex", alignItems: "center", gap: "0.2rem", fontWeight: 700, color: "#f0f6ff", fontSize: "1.1rem" }}>
                  <IndianRupee size={15} />
                  {consultType === "VIDEO" && doctor.videoConsultFee
                    ? doctor.videoConsultFee
                    : doctor.consultationFee}
                </span>
              </div>

              {/* Slots */}
              <h3 style={{ fontSize: "0.85rem", fontWeight: 600, color: "#94a3b8", marginBottom: "0.75rem", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                Available Slots
              </h3>
              {dates.length === 0 ? (
                <p style={{ color: "#64748b", fontSize: "0.85rem", textAlign: "center", padding: "1rem 0" }}>
                  No slots available right now
                </p>
              ) : (
                <div style={{ maxHeight: "320px", overflowY: "auto", display: "grid", gap: "1rem" }}>
                  {dates.slice(0, 3).map((date) => (
                    <div key={date}>
                      <p style={{ fontSize: "0.78rem", color: "#64748b", fontWeight: 600, marginBottom: "0.5rem" }}>{date}</p>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
                        {slotsByDate[date].map((slot) => (
                          <button
                            key={slot.id}
                            id={`slot-btn-${slot.id}`}
                            onClick={() => handleSelectSlot(slot)}
                            style={{
                              padding: "0.35rem 0.75rem",
                              background: selectedSlot?.id === slot.id
                                ? "rgba(41,163,245,0.2)"
                                : "rgba(255,255,255,0.04)",
                              border: `1px solid ${selectedSlot?.id === slot.id ? "rgba(41,163,245,0.5)" : "rgba(255,255,255,0.08)"}`,
                              borderRadius: "0.4rem",
                              color: selectedSlot?.id === slot.id ? "#29a3f5" : "#94a3b8",
                              fontSize: "0.8rem",
                              cursor: "pointer",
                              transition: "all 0.15s",
                            }}
                          >
                            {slot.startTime}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Booking Modal */}
      {bookingOpen && selectedSlot && (
        <BookingModal
          doctor={doctor}
          slot={selectedSlot}
          consultType={consultType}
          onClose={() => { setBookingOpen(false); setSelectedSlot(null); }}
        />
      )}
    </div>
  );
}
