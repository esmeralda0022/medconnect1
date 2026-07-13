import { describe, it, expect, vi, beforeEach } from "vitest";

const mockUpsert = vi.fn();
vi.mock("@/lib/db", () => ({
  db: {
    appointment: {
      create: (...args: any[]) => mockUpsert(...args),
    },
    doctorSlot: {
      findUnique: vi.fn().mockResolvedValue({ id: "slot_1", isAvailable: true, doctorId: "doc_123" }),
      update: vi.fn(),
    }
  },
}));
vi.mock("@/lib/auth", () => ({
  getAuthUserFromRequest: () => ({ userId: "patient_123", role: "PATIENT" }),
}));
vi.mock("razorpay", () => {
  return vi.fn().mockImplementation(() => ({
    orders: {
      create: vi.fn().mockResolvedValue({ id: "order_123", amount: 50000, currency: "INR" })
    }
  }));
});
import { createHmac } from "crypto";

vi.mock("@/lib/db", () => ({
  db: {
    $transaction: (...args: any[]) => mockUpsert(...args),
  },
}));

import { POST } from "@/app/api/booking/route";
import { NextRequest } from "next/server";

describe("Booking & Payments Integration", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.RAZORPAY_KEY_SECRET = "test_secret";
  });

  it("should create an appointment and initialize payment", async () => {
    // Mock the db transaction
    vi.mocked(mockUpsert).mockImplementation(async (callback) => {
      // simulate the tx object
      return await callback({
        doctorSlot: {
          findUnique: vi.fn().mockResolvedValue({ id: "slot_1", isAvailable: true, doctorId: "doc_123" }),
          update: vi.fn(),
        },
        doctorProfile: {
          findUnique: vi.fn().mockResolvedValue({ id: "doc_123", consultationFee: 500 }),
        },
        appointment: {
          create: vi.fn().mockResolvedValue({ id: "apt_1" }),
        },
        auditLog: {
          create: vi.fn(),
        }
      });
    });

    const testSignature = createHmac("sha256", "test_secret")
      .update(`order_123|pay_123`)
      .digest("hex");

    const req = new NextRequest("http://localhost:3000/api/booking", {
      method: "POST",
      body: JSON.stringify({
        slotId: "slot_1",
        doctorId: "doc_123",
        symptoms: "Fever",
        paymentId: "pay_123",
        orderId: "order_123",
        signature: testSignature
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(201);
  });
});
