import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { generateObject } from "ai";
import { google } from "@ai-sdk/google";
import { createGroq } from "@ai-sdk/groq";
import { createHash } from "crypto";

// ─── Schema ──────────────────────────────────────────────────────────────────

const SymptomAnalysisSchema = z.object({
  symptoms: z.array(z.string()).describe("Extracted symptom list"),
  urgency: z.enum(["LOW", "MODERATE", "HIGH", "EMERGENCY"]),
  specializations: z
    .array(z.string())
    .describe("Ranked list of medical specializations needed"),
  bodySystem: z.string().describe("Primary body system affected"),
  redFlags: z.array(z.string()).describe("Warning signs requiring urgent care"),
  followUpQuestions: z
    .array(z.string())
    .optional()
    .describe("Clarifying questions if symptoms are vague"),
});

const RequestSchema = z.object({
  symptoms: z.string().min(3).max(2000),
  language: z.string().optional().default("en"),
});

// ─── AI Models (cascade order) ───────────────────────────────────────────────

const groq = createGroq({ apiKey: process.env.GROQ_API_KEY });

const MODELS = [
  groq("llama-3.3-70b-versatile"),
  groq("llama-3.1-8b-instant"),
  ...(process.env.GOOGLE_GENERATIVE_AI_API_KEY && !process.env.GOOGLE_GENERATIVE_AI_API_KEY.startsWith("placeholder")
    ? [google("gemini-2.0-flash"), google("gemini-2.0-flash-lite")]
    : []),
];

const SYSTEM_PROMPT = `You are a medical triage assistant for MedConnect, an Indian healthcare platform.
Your job: analyze patient symptoms and route to the right medical specialist.

CRITICAL RULES:
1. You are NOT diagnosing. You are ROUTING to the right specialist.
2. Always err on the side of caution with urgency levels.
3. If symptoms suggest emergency (chest pain + breathlessness, severe bleeding, loss of consciousness), set urgency to EMERGENCY.
4. Support input in any language (Hindi, Tamil, Bengali, etc.) — always respond in English JSON.
5. Extract 2-5 specific symptoms from vague descriptions.
6. Recommend 2-3 specializations maximum, ranked by relevance.
7. Include redFlags only if genuinely concerning — don't over-alarm.`;

import { redis } from "@/lib/redis";

// ─── Cache ───────────────────────────────────────────────────────────────────

function getCacheKey(input: string): string {
  return `symptoms:${createHash("md5").update(input.toLowerCase().trim()).digest("hex")}`;
}

async function getFromCache(key: string): Promise<unknown | null> {
  try {
    return await redis.get(key);
  } catch (err) {
    console.warn("[Redis] Cache get failed:", err);
    return null;
  }
}

async function setToCache(key: string, data: unknown, ttlSeconds = 86400) {
  try {
    await redis.set(key, data, { ex: ttlSeconds });
  } catch (err) {
    console.warn("[Redis] Cache set failed:", err);
  }
}

// ─── Route Handler ────────────────────────────────────────────────────────────

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = RequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", code: "VALIDATION_ERROR" },
        { status: 400 }
      );
    }

    const { symptoms } = parsed.data;
    const cacheKey = getCacheKey(symptoms);

    // Check cache first
    const cached = await getFromCache(cacheKey);
    if (cached) {
      return NextResponse.json(
        { data: cached, cached: true },
        { status: 200 }
      );
    }

    // Try models in cascade
    let lastError: Error | null = null;
    let modelUsed = "";

    for (const model of MODELS) {
      try {
        const start = Date.now();
        const { object } = await generateObject({
          model,
          schema: SymptomAnalysisSchema,
          system: SYSTEM_PROMPT,
          prompt: symptoms,
          temperature: 0.1,
        });

        modelUsed = model.modelId;
        console.info(`[AI] Model: ${modelUsed} | Latency: ${Date.now() - start}ms`);

        // Cache result
        await setToCache(cacheKey, object);

        return NextResponse.json(
          { data: object, cached: false, model: modelUsed },
          { status: 200 }
        );
      } catch (err) {
        lastError = err as Error;
        console.warn(`[AI] Model failed: ${model.modelId} →`, err);
        continue;
      }
    }

    // All models exhausted
    console.error("[AI] All models failed:", lastError?.message);
    return NextResponse.json(
      {
        error: "AI analysis temporarily unavailable. Please try again.",
        code: "AI_UNAVAILABLE",
      },
      { status: 503 }
    );
  } catch (error) {
    console.error("[POST /api/ai/symptoms]", error);
    return NextResponse.json(
      { error: "Internal server error", code: "INTERNAL_ERROR" },
      { status: 500 }
    );
  }
}
