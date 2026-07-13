"use client";
/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars */

import { useState, useEffect, useCallback } from "react";
import { Search, MapPin, Star, Clock, IndianRupee, Filter, Loader2, SlidersHorizontal } from "lucide-react";
import Link from "next/link";

interface Doctor {
  id: string;
  name: string;
  avatar?: string;
  specializations: string[];
  qualifications: string[];
  experience: number;
  rating: number;
  totalReviews: number;
  consultationFee: number;
  city?: string;
  isVerified: boolean;
  nextSlot?: { id: string; date: string; startTime: string };
}

interface Props {
  initialSearch?: string;
  initialSpecialization?: string;
  initialCity?: string;
}

const SPECIALIZATIONS = [
  "All", "Cardiologist", "Dermatologist", "Neurologist", "Pediatrician",
  "Orthopedist", "General Physician", "ENT Specialist", "Ophthalmologist",
  "Psychiatrist", "Gynecologist",
];

function formatDate(iso: string) {
  const d = new Date(iso);
  const today = new Date();
  const tomorrow = new Date();
  tomorrow.setDate(today.getDate() + 1);
  if (d.toDateString() === today.toDateString()) return "Today";
  if (d.toDateString() === tomorrow.toDateString()) return "Tomorrow";
  return d.toLocaleDateString("en-IN", { weekday: "short", month: "short", day: "numeric" });
}

function StarRating({ rating }: { rating: number }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: "0.25rem" }}>
      <span style={{ color: "#f59e0b", fontSize: "0.85rem" }}>★</span>
      <span style={{ fontWeight: 600, color: "#f0f6ff", fontSize: "0.85rem" }}>{rating.toFixed(1)}</span>
    </span>
  );
}

function DoctorCard({ doctor }: { doctor: Doctor }) {
  const initials = (doctor.name || "Dr")
    .split(" ")
    .slice(-2)
    .map((n) => n[0])
    .join("");


  return (
    <Link
      href={`/doctors/${doctor.id}`}
      id={`doctor-card-${doctor.id}`}
      style={{ textDecoration: "none", display: "block" }}
    >
      <div
        className="card"
        style={{
          padding: "1.5rem",
          display: "flex",
          gap: "1rem",
          cursor: "pointer",
          transition: "all 0.2s ease",
        }}
      >
        {/* Avatar */}
        <div
          style={{
            width: "64px",
            height: "64px",
            borderRadius: "50%",
            background: "linear-gradient(135deg, #1068b1, #a78bfa)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "1.2rem",
            fontWeight: 700,
            color: "white",
            flexShrink: 0,
            position: "relative",
          }}
        >
          {doctor.avatar ? (
            <img
              src={doctor.avatar}
              alt={doctor.name}
              style={{ width: "100%", height: "100%", borderRadius: "50%", objectFit: "cover" }}
            />
          ) : (
            initials
          )}
          {doctor.isVerified && (
            <span
              style={{
                position: "absolute",
                bottom: 0,
                right: 0,
                width: "18px",
                height: "18px",
                background: "#22c55e",
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "0.6rem",
                border: "2px solid var(--color-surface-card)",
              }}
            >
              ✓
            </span>
          )}
        </div>

        {/* Info */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "0.5rem", flexWrap: "wrap" }}>
            <div>
              <h3 style={{ fontSize: "1rem", fontWeight: 700, color: "#f0f6ff", marginBottom: "0.15rem" }}>
                Dr. {doctor.name}
              </h3>
              <p style={{ color: "#29a3f5", fontSize: "0.82rem", fontWeight: 500 }}>
                {doctor.specializations.join(", ")}
              </p>
            </div>
            <div style={{ textAlign: "right", flexShrink: 0 }}>
              <div style={{ fontSize: "1.05rem", fontWeight: 700, color: "#f0f6ff", display: "flex", alignItems: "center", gap: "0.2rem", justifyContent: "flex-end" }}>
                <IndianRupee size={14} />
                {doctor.consultationFee}
              </div>
              <div style={{ color: "#64748b", fontSize: "0.75rem" }}>per visit</div>
            </div>
          </div>

          {/* Meta row */}
          <div style={{ display: "flex", gap: "1rem", marginTop: "0.6rem", flexWrap: "wrap" }}>
            <StarRating rating={doctor.rating} />
            <span style={{ color: "#64748b", fontSize: "0.82rem" }}>
              {doctor.totalReviews} reviews
            </span>
            <span style={{ color: "#64748b", fontSize: "0.82rem", display: "flex", alignItems: "center", gap: "0.25rem" }}>
              <Clock size={12} />
              {doctor.experience}y exp
            </span>
            {doctor.city && (
              <span style={{ color: "#64748b", fontSize: "0.82rem", display: "flex", alignItems: "center", gap: "0.25rem" }}>
                <MapPin size={12} />
                {doctor.city}
              </span>
            )}
          </div>

          {/* Next slot */}
          {doctor.nextSlot && (
            <div
              style={{
                marginTop: "0.75rem",
                display: "inline-flex",
                alignItems: "center",
                gap: "0.4rem",
                padding: "0.3rem 0.8rem",
                background: "rgba(34, 197, 94, 0.1)",
                border: "1px solid rgba(34, 197, 94, 0.25)",
                borderRadius: "999px",
                color: "#22c55e",
                fontSize: "0.78rem",
                fontWeight: 500,
              }}
            >
              <span>⚡</span>
              {formatDate(doctor.nextSlot.date)} at {doctor.nextSlot.startTime}
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}

export default function DoctorSearch({ initialSearch, initialSpecialization, initialCity }: Props) {
  const [search, setSearch] = useState(initialSearch || "");
  const [specialization, setSpecialization] = useState(initialSpecialization || "All");
  const [city, setCity] = useState(initialCity || "");
  const [maxFee, setMaxFee] = useState("");
  const [minExp, setMinExp] = useState("");
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  const fetchDoctors = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set("q", search);
      if (specialization && specialization !== "All") params.set("specializations", specialization);
      if (city) params.set("city", city);
      if (maxFee) params.set("maxFee", maxFee);
      if (minExp) params.set("minExperience", minExp);

      const res = await fetch(`/api/doctors/search?${params}`);
      const json = await res.json();
      
      if (json.data) {
        // Map and parse specializations if they are JSON strings
        const formatted = json.data.map((d: any) => ({
          ...d,
          name: d.user?.name || d.name || "Specialist",
          avatar: d.user?.avatar || d.avatar,
          specializations: typeof d.specializations === 'string' 
            ? JSON.parse(d.specializations) 
            : (d.specializations || [])
        }));

        setDoctors(formatted);
        setTotal(formatted.length);
      }
    } catch (err) {
      console.error("Search failed", err);
    } finally {
      setIsLoading(false);
    }
  }, [search, specialization, city, maxFee, minExp]);


  useEffect(() => {
    const timer = setTimeout(fetchDoctors, 300);
    return () => clearTimeout(timer);
  }, [fetchDoctors]);

  return (
    <div>
      {/* Search Bar */}
      <div style={{ marginBottom: "1.25rem" }}>
        <div
          style={{
            display: "flex",
            gap: "0.75rem",
            alignItems: "center",
            background: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: "0.75rem",
            padding: "0.6rem 1rem",
          }}
        >
          <Search size={18} style={{ color: "#64748b", flexShrink: 0 }} />
          <input
            id="doctor-search-input"
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by doctor name or specialization..."
            style={{
              flex: 1,
              background: "transparent",
              border: "none",
              outline: "none",
              color: "#f0f6ff",
              fontSize: "0.95rem",
            }}
          />
          <button
            id="toggle-filters-btn"
            onClick={() => setShowFilters(!showFilters)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.4rem",
              padding: "0.4rem 0.9rem",
              background: showFilters || city || maxFee || minExp ? "rgba(41,163,245,0.15)" : "rgba(255,255,255,0.06)",
              border: `1px solid ${showFilters || city || maxFee || minExp ? "rgba(41,163,245,0.4)" : "rgba(255,255,255,0.1)"}`,
              borderRadius: "0.5rem",
              color: showFilters || city || maxFee || minExp ? "#29a3f5" : "#94a3b8",
              fontSize: "0.82rem",
              cursor: "pointer",
              flexShrink: 0,
            }}
          >
            <SlidersHorizontal size={14} />
            Filters {(city || maxFee || minExp) && `(${[city, maxFee, minExp].filter(Boolean).length})`}
          </button>
        </div>

        {/* Filters panel */}
        {showFilters && (
          <div
            style={{
              marginTop: "0.75rem",
              padding: "1rem",
              background: "rgba(17,24,39,0.8)",
              border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: "0.75rem",
              display: "flex",
              gap: "1rem",
              flexWrap: "wrap",
              alignItems: "flex-end",
            }}
          >
            <div style={{ flex: "1", minWidth: "160px" }}>
              <label style={{ display: "block", fontSize: "0.78rem", color: "#64748b", marginBottom: "0.4rem" }}>
                City
              </label>
              <input
                id="city-filter"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g. Mumbai"
                style={{
                  width: "100%",
                  padding: "0.5rem 0.75rem",
                  background: "rgba(255,255,255,0.04)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: "0.5rem",
                  color: "#f0f6ff",
                  fontSize: "0.875rem",
                  outline: "none",
                }}
              />
            </div>
            <div style={{ flex: "1", minWidth: "160px" }}>
              <label style={{ display: "block", fontSize: "0.78rem", color: "#64748b", marginBottom: "0.4rem" }}>
                Max Fee (₹)
              </label>
              <input
                type="number"
                value={maxFee}
                onChange={(e) => setMaxFee(e.target.value)}
                placeholder="e.g. 1000"
                style={{
                  width: "100%",
                  padding: "0.5rem 0.75rem",
                  background: "rgba(255,255,255,0.04)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: "0.5rem",
                  color: "#f0f6ff",
                  fontSize: "0.875rem",
                  outline: "none",
                }}
              />
            </div>
            <div style={{ flex: "1", minWidth: "160px" }}>
              <label style={{ display: "block", fontSize: "0.78rem", color: "#64748b", marginBottom: "0.4rem" }}>
                Min Experience (Yrs)
              </label>
              <input
                type="number"
                value={minExp}
                onChange={(e) => setMinExp(e.target.value)}
                placeholder="e.g. 5"
                style={{
                  width: "100%",
                  padding: "0.5rem 0.75rem",
                  background: "rgba(255,255,255,0.04)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: "0.5rem",
                  color: "#f0f6ff",
                  fontSize: "0.875rem",
                  outline: "none",
                }}
              />
            </div>
            <button
              onClick={() => { setCity(""); setMaxFee(""); setMinExp(""); }}
              style={{
                padding: "0.5rem 1rem",
                background: "rgba(239,68,68,0.1)",
                border: "1px solid rgba(239,68,68,0.2)",
                borderRadius: "0.5rem",
                color: "#ef4444",
                fontSize: "0.85rem",
                cursor: "pointer",
                height: "38px"
              }}
            >
              Clear
            </button>
          </div>
        )}
      </div>

      {/* Specialization chips */}
      <div
        style={{
          display: "flex",
          gap: "0.5rem",
          flexWrap: "wrap",
          marginBottom: "1.5rem",
        }}
      >
        {SPECIALIZATIONS.map((s) => (
          <button
            key={s}
            id={`spec-filter-${s.toLowerCase().replace(/\s+/g, "-")}`}
            onClick={() => setSpecialization(s)}
            style={{
              padding: "0.35rem 0.9rem",
              borderRadius: "999px",
              border: `1px solid ${specialization === s ? "rgba(41,163,245,0.5)" : "rgba(255,255,255,0.08)"}`,
              background: specialization === s ? "rgba(41,163,245,0.12)" : "transparent",
              color: specialization === s ? "#29a3f5" : "#64748b",
              fontSize: "0.8rem",
              cursor: "pointer",
              transition: "all 0.15s ease",
              fontWeight: specialization === s ? 600 : 400,
              whiteSpace: "nowrap",
            }}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Results header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1rem" }}>
        <p style={{ color: "#64748b", fontSize: "0.85rem" }}>
          {isLoading ? "Searching…" : `${total} doctor${total !== 1 ? "s" : ""} found`}
        </p>
        {!isLoading && doctors.length === 0 && (
          <p style={{ color: "#94a3b8", fontSize: "0.82rem" }}>Try adjusting your search</p>
        )}
      </div>

      {/* Results */}
      {isLoading ? (
        <div style={{ display: "grid", gap: "1rem" }}>
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              style={{
                height: "130px",
                background: "rgba(255,255,255,0.03)",
                borderRadius: "1rem",
                border: "1px solid rgba(255,255,255,0.05)",
                animation: "pulse 1.5s ease-in-out infinite",
              }}
            />
          ))}
        </div>
      ) : (
        <div style={{ display: "grid", gap: "1rem" }}>
          {doctors.map((doctor) => (
            <DoctorCard key={doctor.id} doctor={doctor} />
          ))}
          {doctors.length === 0 && (
            <div
              style={{
                textAlign: "center",
                padding: "4rem 1rem",
                color: "#475569",
              }}
            >
              <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>🔍</div>
              <p style={{ fontSize: "1rem", fontWeight: 600, color: "#64748b" }}>No doctors found</p>
              <p style={{ fontSize: "0.85rem", marginTop: "0.4rem" }}>
                Try a different search or specialization
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
