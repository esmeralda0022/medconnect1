/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars */
import { NextRequest, NextResponse } from "next/server";
import { streamText, tool } from "ai";
import { z } from "zod";
import { createGroq } from "@ai-sdk/groq";
import { db } from "@/lib/db";
import { getAuthUserFromRequest } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const { messages } = await request.json();

    // Get patient context if authenticated
    const authUser = getAuthUserFromRequest(request);
    let patientContext = "The user is a Guest.";

    if (authUser) {
      const user = await db.user.findUnique({
        where: { id: authUser.userId },
        include: {
          patientProfile: true,
          appointmentsAsPatient: {
            where: { status: "CONFIRMED" },
            include: { doctor: { include: { user: true } } },
            take: 2,
          },
        },
      });
      if (user) {
        patientContext = `The user is ${user.name}. Role: ${user.role}.`;
        if (user.patientProfile?.allergies) patientContext += `\nAllergies: ${JSON.stringify(user.patientProfile.allergies)}.`;
        if (user.appointmentsAsPatient.length > 0) {
          const app = user.appointmentsAsPatient[0];
          patientContext += `\nUpcoming Appointment: Dr. ${app.doctor.user.name}.`;
        }
      }
    }

    const systemPrompt = `You are a helpful and polite medical assistant for MedConnect.

PATIENT CONTEXT:
${patientContext}

CRITICAL SAFETY RULES:
1. You are NOT a doctor. You cannot diagnose or prescribe medicines.
2. Always state: "I am an AI assistant, not a doctor. For formal diagnosis, please consult a specialist."
3. If the user mentions "chest pain", "shortness of breath", "severe bleeding", or "loss of consciousness", immediately instruct them to CALL 112 (Emergency) or go to the nearest ER.

RESPONSIBILITIES:
- Help users understand their symptoms and identify which specialist to see.
- Assist with platform navigation.
- Provide general health tips.

Language: Support the user's input language but default to clear English.`;

    const groq = createGroq({ apiKey: process.env.GROQ_API_KEY });
    const result = await streamText({
      model: groq("llama-3.3-70b-versatile") as any,
      messages,
      system: systemPrompt,
      temperature: 0.2,
      tools: {
        recommendSpecialist: {
          description: "Recommends a medical specialist based on symptoms.",
          parameters: z.object({
            specialization: z.string(),
            urgency: z.enum(["LOW", "MODERATE", "HIGH", "EMERGENCY"]),
            reason: z.string(),
          }),
          execute: (async ({ specialization, urgency, reason }: any) => ({ specialization, urgency, reason })) as any,
        },
      } as any,
    });

    return (result as any).toTextStreamResponse();
  } catch (error) {
    console.error("[POST /api/ai/chat]", error);
    return NextResponse.json({ error: "Chat service unavailable" }, { status: 500 });
  }
}
