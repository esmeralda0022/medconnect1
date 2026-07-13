"use client";

import { useState, useEffect, useCallback } from "react";
import { 
  Calendar as CalendarIcon, 
  Clock, 
  ChevronRight, 
  Loader2, 
  CheckCircle2,
  AlertCircle
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";

interface Slot {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  isAvailable: boolean;
}

interface Props {
  doctorId: string;
}

export default function SlotPicker({ doctorId }: Props) {
  const router = useRouter();
  const [slots, setSlots] = useState<Slot[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isBooking, setIsBooking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null);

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

  const fetchSlots = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/slots?doctorId=${doctorId}`);
      const json = await response.json();
      if (!response.ok) throw new Error(json.error || "Failed to load slots");
      setSlots(json.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not fetch availability");
    } finally {
      setIsLoading(false);
    }
  }, [doctorId]);

  useEffect(() => {
    fetchSlots();
  }, [fetchSlots]);

  const handleBooking = async () => {
    if (!selectedSlot) return;
    setIsBooking(true);
    setError(null);

    try {
      const orderRes = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slotId: selectedSlot.id,
          doctorId,
          type: "IN_PERSON",
        }),
      });

      const orderJson = await orderRes.json();
      if (!orderRes.ok) {
        throw new Error(orderJson.error || "Could not start checkout");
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
        description: `Consultation with Dr. ${order.doctorName || ""}`,
        order_id: order.orderId,
        image: "https://cdn-icons-png.flaticon.com/512/3004/3004416.png",
        theme: { color: "#29a3f5" },
        handler: async (response: {
          razorpay_payment_id: string;
          razorpay_order_id: string;
          razorpay_signature: string;
        }) => {
          const bookingRes = await fetch("/api/booking", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              slotId: selectedSlot.id,
              doctorId,
              type: "IN_PERSON",
              paymentId: response.razorpay_payment_id,
              orderId: response.razorpay_order_id,
              signature: response.razorpay_signature,
            }),
          });

          const bookingJson = await bookingRes.json();
          if (!bookingRes.ok) {
            throw new Error(bookingJson.error || "Booking failed");
          }

          router.push("/dashboard/patient");
          router.refresh();
        },
      });

      checkout.on("payment.failed", (response: unknown) => {
        const res = response as { error?: { description?: string; reason?: string } };
        const reason =
          res?.error?.description ||
          res?.error?.reason ||
          "Payment failed. Please try again.";
        setError(reason);
      });

      checkout.open();

    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setIsBooking(false);
    }
  };

  const groupedSlots = slots.reduce((acc, slot) => {
    const date = slot.date.split("T")[0];
    if (!acc[date]) acc[date] = [];
    acc[date].push(slot);
    return acc;
  }, {} as Record<string, Slot[]>);

  const dates = Object.keys(groupedSlots).sort();

  return (
    <div className="card" style={{ padding: "1.5rem" }}>
      <h3 style={{ fontSize: "1.1rem", fontWeight: 700, color: "white", marginBottom: "1.5rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
        <CalendarIcon size={20} style={{ color: "var(--color-brand-500)" }} /> Available Slots
      </h3>

      {isLoading ? (
        <div style={{ display: "flex", justifyContent: "center", padding: "3rem" }}>
          <Loader2 className="animate-spin" style={{ color: "#29a3f5" }} />
        </div>
      ) : dates.length === 0 ? (
        <div style={{ textAlign: "center", padding: "2rem", color: "#64748b" }}>
          <AlertCircle size={32} style={{ margin: "0 auto 0.75rem", opacity: 0.3 }} />
          <p style={{ fontSize: "0.9rem" }}>Dr. has no available slots at the moment.</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
           {dates.map((date) => (
             <div key={date}>
                <p style={{ fontSize: "0.82rem", fontWeight: 700, color: "#64748b", marginBottom: "0.75rem", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                   {new Date(date).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}
                </p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.6rem" }}>
                   {groupedSlots[date].map((slot) => (
                     <button
                       key={slot.id}
                       onClick={() => setSelectedSlot(slot)}
                       style={{
                         padding: "0.5rem 1rem", borderRadius: "0.5rem", fontSize: "0.85rem",
                         fontWeight: 600, cursor: "pointer",
                         background: selectedSlot?.id === slot.id ? "var(--color-brand-500)" : "rgba(255,255,255,0.04)",
                         border: `1px solid ${selectedSlot?.id === slot.id ? "var(--color-brand-500)" : "rgba(255,255,255,0.1)"}`,
                         color: selectedSlot?.id === slot.id ? "white" : "#cbd5e1",
                         transition: "all 0.2s",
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

      {selectedSlot && (
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ marginTop: "2rem", paddingTop: "1.5rem", borderTop: "1px solid rgba(255,255,255,0.1)" }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.25rem" }}>
             <div>
                <p style={{ fontSize: "0.8rem", color: "#64748b", fontWeight: 600 }}>Selected Time</p>
                <p style={{ fontSize: "1rem", fontWeight: 700, color: "white" }}>
                  {new Date(selectedSlot.date).toLocaleDateString()} at {selectedSlot.startTime}
                </p>
             </div>
             <div style={{ color: "#22c55e" }}>
                <CheckCircle2 size={24} />
             </div>
          </div>

          <button
            onClick={handleBooking}
            disabled={isBooking}
            className="btn-primary"
            style={{ width: "100%", justifyContent: "center", padding: "0.85rem" }}
          >
            {isBooking ? <Loader2 size={18} className="animate-spin" /> : "Pay Securely & Book"}
          </button>
        </motion.div>
      )}

      {error && (
        <p style={{ color: "#ef4444", fontSize: "0.82rem", marginTop: "1rem", textAlign: "center" }}>
          {error}
        </p>
      )}
    </div>
  );
}
