import { describe, it, expect, vi, beforeEach } from "vitest";

const mockCreate = vi.fn();
vi.mock("@/lib/db", () => ({
  db: {
    doctorProfile: {
      findUnique: vi.fn().mockResolvedValue({ id: "doc_123" }),
    },
    doctorSlot: {
      createMany: (...args: any[]) => mockCreate(...args),
    },
  },
}));
vi.mock("@/lib/auth", () => ({
  getAuthUserFromRequest: () => ({ userId: "user_123", role: "DOCTOR" }),
}));

import { POST } from "@/app/api/slots/route";
import { NextRequest } from "next/server";

describe("Doctor Slots API", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should create a new slot successfully", async () => {
    mockCreate.mockResolvedValue({
      count: 1
    });

    const req = new NextRequest("http://localhost:3000/api/slots", {
      method: "POST",
      body: JSON.stringify({
        date: "2026-07-20",
        slots: [
          { startTime: "10:00", endTime: "10:30" }
        ]
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(201);
  });
});
