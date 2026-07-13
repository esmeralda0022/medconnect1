import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock DB
const mockFindMany = vi.fn();
vi.mock("@/lib/db", () => ({
  db: {
    doctorProfile: {
      findMany: (...args: any[]) => mockFindMany(...args),
    },
  },
}));

import { GET } from "@/app/api/doctors/search/route";
import { NextRequest } from "next/server";

describe("Doctor Search Route", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should return list of verified doctors", async () => {
    mockFindMany.mockResolvedValue([
      {
        id: "doc_123",
        experience: 10,
        rating: 4.8,
        specializations: ["Cardiologist"],
        consultationFee: 500,
        city: "Mumbai",
        isVerified: true,
        user: { name: "Dr. Smith", avatar: null },
      },
    ]);

    const req = new NextRequest("http://localhost:3000/api/doctors/search?q=Cardiologist");
    const res = await GET(req);
    expect(res.status).toBe(200);

    const data = await res.json();
    expect(data.data.length).toBe(1);
    expect(data.data[0].name).toBe("Dr. Smith");

    // Ensure it queried for verified doctors
    expect(mockFindMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          isVerified: true,
        }),
      })
    );
  });
});
