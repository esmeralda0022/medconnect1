import { describe, it, expect, vi } from "vitest";

// Mock AI SDK
vi.mock("ai", () => ({
  generateText: vi.fn().mockResolvedValue({
    text: JSON.stringify({
      symptoms: ["Headache"],
      urgency: "LOW",
      specializations: ["General Medicine"],
      bodySystem: "Nervous",
      redFlags: [],
    }),
  }),
}));

import { POST } from "@/app/api/ai/symptoms/route";
import { NextRequest } from "next/server";

describe("AI Symptom Route", () => {
  it("should return 400 for invalid input", async () => {
    const req = new NextRequest("http://localhost:3000/api/ai/symptoms", {
      method: "POST",
      body: JSON.stringify({ symptoms: "a" }), // too short
    });

    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it("should process symptoms and return analysis", async () => {
    const req = new NextRequest("http://localhost:3000/api/ai/symptoms", {
      method: "POST",
      body: JSON.stringify({ symptoms: "I have a severe headache" }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.data.symptoms).toContain("Headache");
    expect(data.data.urgency).toBe("LOW");
  });
});
