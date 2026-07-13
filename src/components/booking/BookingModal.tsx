"use client";

import { useState } from "react";
import { X, CheckCircle, Loader2, IndianRupee, Calendar, Clock } from "lucide-react";

interface Slot {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  duration: number;
}

interface Doctor {
  id: string;
  name: string;
  specializations: string[];
  consultationFee: number;
  videoConsultFee?: number;
}

interface Props {
  doctor: Doctor;
  slot: Slot;
  consultType: "IN_PERSON" | "VIDEO";
  onClose: () => void;
}

type Step = "form" | "loading" | "success";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

function modeLabel(type: "IN_PERSON" | "VIDEO") {
  return type === "VIDEO" ? "Video" : "In-person";
}

export default function BookingModal({ doctor, slot, consultType, onClose }: Props) {
  const [step, setStep] = useState<Step>("form");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [symptoms, setSymptoms] = useState("");
  const [error, setError] = useState("");
  const [appointmentId, setAppointmentId] = useState("");

  const fee =
    consultType === "VIDEO" && doctor.videoConsultFee
      ? doctor.videoConsultFee
      : doctor.consultationFee;

  const loadRazorpay = () =>
    new Promise<boolean>((resolve) => {
      const existing = document.querySelector(
        'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
      );
      if (existing) {
        resolve(true);
        return;
      }

      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setStep("loading");

    try {
      const orderRes = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          doctorId: doctor.id,
          slotId: slot.id,
          type: consultType,
        }),
      });

      const orderJson = await orderRes.json();
      if (!orderRes.ok) {
        if (orderRes.status === 401 || orderRes.status === 403) {
          throw new Error("Please sign in with a patient account before paying for this appointment.");
        }
        throw new Error(orderJson.error || "Could not initiate payment");
      }

      const isLoaded = await loadRazorpay();
      if (!isLoaded) {
        throw new Error("Razorpay checkout could not be loaded");
      }

      const RazorpayCtor = (window as Window & { Razorpay?: new (options: Record<string, unknown>) => { open: () => void; on: (event: string, handler: (response: unknown) => void) => void } }).Razorpay;
      if (!RazorpayCtor) {
        throw new Error("Razorpay checkout is unavailable");
      }

      const order = orderJson.data;
      const checkout = new RazorpayCtor({
        key: order.key,
        amount: order.amount,
        currency: order.currency,
        name: "MedConnect",
        description: `Consultation with Dr. ${doctor.name}`,
        order_id: order.orderId,
        image: "https://cdn-icons-png.flaticon.com/512/3004/3004416.png", // Explicit HTTPS image to prevent Mixed Content errors on localhost
        prefill: {
          name,
          contact: phone,
        },
        notes: {
          slotId: slot.id,
          doctorId: doctor.id,
        },
        theme: { color: "#29a3f5" },
        handler: async (response: {
          razorpay_payment_id: string;
          razorpay_order_id: string;
          razorpay_signature: string;
        }) => {
          try {
            const bookingRes = await fetch("/api/booking", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                doctorId: doctor.id,
                slotId: slot.id,
                symptoms,
                type: consultType,
                paymentId: response.razorpay_payment_id,
                orderId: response.razorpay_order_id,
                signature: response.razorpay_signature,
              }),
            });

            const bookingJson = await bookingRes.json();
            if (!bookingRes.ok) {
              throw new Error(bookingJson.error || "Booking failed");
            }

            setAppointmentId(bookingJson.data.id);
            setStep("success");
          } catch (handlerError) {
            setError(
              handlerError instanceof Error
                ? handlerError.message
                : "Payment succeeded but booking confirmation failed."
            );
            setStep("form");
          }
        },
      });

      checkout.on("payment.failed", (response: unknown) => {
        const res = response as { error?: { description?: string; reason?: string } };
        const reason =
          res?.error?.description ||
          res?.error?.reason ||
          "Payment failed. Please try again.";
        setError(reason);
        setStep("form");
      });

      checkout.open();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setStep("form");
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 100,
        background: "rgba(0,0,0,0.7)",
        backdropFilter: "blur(6px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1rem",
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        style={{
          background: "var(--color-surface-card)",
          border: "1px solid rgba(255,255,255,0.1)",
          borderRadius: "1.25rem",
          width: "100%",
          maxWidth: "460px",
          padding: "2rem",
          position: "relative",
          animation: "fade-up 0.25s ease",
        }}
      >
        <button
          id="close-modal-btn"
          onClick={onClose}
          style={{
            position: "absolute",
            top: "1rem",
            right: "1rem",
            background: "rgba(255,255,255,0.06)",
            border: "none",
            borderRadius: "50%",
            width: "32px",
            height: "32px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            color: "#64748b",
          }}
        >
          <X size={16} />
        </button>

        {step === "success" && (
          <div style={{ textAlign: "center", padding: "1rem 0" }}>
            <CheckCircle size={56} style={{ color: "#22c55e", margin: "0 auto 1rem" }} />
            <h2
              style={{
                fontSize: "1.25rem",
                fontWeight: 700,
                color: "#f0f6ff",
                marginBottom: "0.5rem",
              }}
            >
              Appointment Confirmed
            </h2>
            <p style={{ color: "#94a3b8", fontSize: "0.9rem", marginBottom: "1.5rem" }}>
              Your appointment with Dr. {doctor.name} has been booked and the test fee was
              captured via Razorpay.
            </p>
            <div
              style={{
                background: "rgba(34,197,94,0.08)",
                border: "1px solid rgba(34,197,94,0.2)",
                borderRadius: "0.75rem",
                padding: "1rem",
                marginBottom: "1.5rem",
                textAlign: "left",
              }}
            >
              <div style={{ display: "grid", gap: "0.5rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: "#64748b", fontSize: "0.82rem" }}>Booking ID</span>
                  <span
                    style={{
                      color: "#f0f6ff",
                      fontSize: "0.82rem",
                      fontFamily: "monospace",
                    }}
                  >
                    {appointmentId.slice(-8).toUpperCase()}
                  </span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: "#64748b", fontSize: "0.82rem" }}>Doctor</span>
                  <span style={{ color: "#f0f6ff", fontSize: "0.82rem" }}>Dr. {doctor.name}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: "#64748b", fontSize: "0.82rem" }}>Date & Time</span>
                  <span style={{ color: "#f0f6ff", fontSize: "0.82rem" }}>
                    {formatDate(slot.date)} at {slot.startTime}
                  </span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: "#64748b", fontSize: "0.82rem" }}>Mode</span>
                  <span style={{ color: "#f0f6ff", fontSize: "0.82rem" }}>
                    {modeLabel(consultType)}
                  </span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: "#64748b", fontSize: "0.82rem" }}>Paid</span>
                  <span style={{ color: "#f0f6ff", fontSize: "0.82rem" }}>
                    {fee} via Razorpay Test Mode
                  </span>
                </div>
              </div>
            </div>
            <button
              id="done-booking-btn"
              onClick={onClose}
              className="btn-primary"
              style={{ width: "100%", justifyContent: "center" }}
            >
              Done
            </button>
          </div>
        )}

        {step === "loading" && (
          <div style={{ textAlign: "center", padding: "2rem 0" }}>
            <Loader2
              size={40}
              style={{
                color: "#29a3f5",
                margin: "0 auto 1rem",
                animation: "spin 1s linear infinite",
              }}
            />
            <p style={{ color: "#94a3b8" }}>Preparing your Razorpay checkout...</p>
          </div>
        )}

        {step === "form" && (
          <>
            <h2
              style={{
                fontSize: "1.15rem",
                fontWeight: 700,
                color: "#f0f6ff",
                marginBottom: "0.25rem",
              }}
            >
              Book Appointment
            </h2>
            <p style={{ color: "#64748b", fontSize: "0.85rem", marginBottom: "1.5rem" }}>
              Dr. {doctor.name} | {doctor.specializations[0]}
            </p>

            <div
              style={{
                background: "rgba(41,163,245,0.06)",
                border: "1px solid rgba(41,163,245,0.15)",
                borderRadius: "0.75rem",
                padding: "0.875rem 1rem",
                marginBottom: "1.25rem",
                display: "grid",
                gap: "0.4rem",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  color: "#94a3b8",
                  fontSize: "0.83rem",
                }}
              >
                <Calendar size={13} />
                {formatDate(slot.date)} at {slot.startTime} - {slot.endTime}
              </div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  color: "#94a3b8",
                  fontSize: "0.83rem",
                }}
              >
                <Clock size={13} />
                {slot.duration} min | {modeLabel(consultType)}
              </div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  fontWeight: 600,
                  color: "#f0f6ff",
                  fontSize: "0.9rem",
                }}
              >
                <IndianRupee size={13} />
                {fee} consultation fee
              </div>
            </div>

            <form onSubmit={handleBooking} style={{ display: "grid", gap: "0.875rem" }}>
              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "0.8rem",
                    color: "#64748b",
                    marginBottom: "0.35rem",
                  }}
                >
                  Full Name
                </label>
                <input
                  id="booking-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  style={{
                    width: "100%",
                    padding: "0.6rem 0.9rem",
                    background: "rgba(255,255,255,0.04)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: "0.5rem",
                    color: "#f0f6ff",
                    fontSize: "0.9rem",
                    outline: "none",
                    boxSizing: "border-box",
                  }}
                />
              </div>
              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "0.8rem",
                    color: "#64748b",
                    marginBottom: "0.35rem",
                  }}
                >
                  Phone Number
                </label>
                <input
                  id="booking-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 9876543210"
                  style={{
                    width: "100%",
                    padding: "0.6rem 0.9rem",
                    background: "rgba(255,255,255,0.04)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: "0.5rem",
                    color: "#f0f6ff",
                    fontSize: "0.9rem",
                    outline: "none",
                    boxSizing: "border-box",
                  }}
                />
              </div>
              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "0.8rem",
                    color: "#64748b",
                    marginBottom: "0.35rem",
                  }}
                >
                  Symptoms (optional)
                </label>
                <textarea
                  id="booking-symptoms"
                  value={symptoms}
                  onChange={(e) => setSymptoms(e.target.value)}
                  placeholder="Briefly describe your symptoms..."
                  rows={2}
                  style={{
                    width: "100%",
                    padding: "0.6rem 0.9rem",
                    background: "rgba(255,255,255,0.04)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: "0.5rem",
                    color: "#f0f6ff",
                    fontSize: "0.9rem",
                    outline: "none",
                    resize: "vertical",
                    boxSizing: "border-box",
                    fontFamily: "inherit",
                  }}
                />
              </div>

              {error && (
                <p
                  style={{
                    color: "#fca5a5",
                    fontSize: "0.82rem",
                    padding: "0.5rem 0.75rem",
                    background: "rgba(239,68,68,0.1)",
                    borderRadius: "0.4rem",
                  }}
                >
                  {error}
                </p>
              )}

              <button
                id="confirm-booking-btn"
                type="submit"
                className="btn-primary"
                style={{ width: "100%", justifyContent: "center", marginTop: "0.25rem" }}
              >
                Pay Securely | {fee}
              </button>

              <p style={{ textAlign: "center", color: "#475569", fontSize: "0.75rem" }}>
                Razorpay test payment only. Use test-mode cards, UPI, or wallets.
              </p>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
