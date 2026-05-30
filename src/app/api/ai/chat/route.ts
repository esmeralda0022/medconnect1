import { NextRequest, NextResponse } from "next/server";
import { streamText } from "ai";
import { z } from "zod";
import { google } from "@ai-sdk/google";
import { db } from "@/lib/db";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  try {
    const { messages } = await request.json();

    // Get patient context if authenticated
    const supabase = await createClient();
    const { data: { user: supabaseUser } } = await supabase.auth.getUser();

    let patientContext = "The user is a Guest.";
    if (supabaseUser) {
      const user = await db.user.findUnique({
        where: { supabaseId: supabaseUser.id },
        include: { 
          patientProfile: true, 
          appointmentsAsPatient: { 
            where: { status: 'CONFIRMED' },
            include: { doctor: { include: { user: true } } },
            take: 2 
          } 
        },
      });

      if (user) {
        patientContext = `The user is ${user.name}. Role: ${user.role}.`;
        if (user.patientProfile) {
          patientContext += `\nMedical History/Allergies: ${user.patientProfile.allergies}.`;
        }
        if (user.appointmentsAsPatient.length > 0) {
          const app = user.appointmentsAsPatient[0];
          patientContext += `\nUpcoming Appointment: Dr. ${app.doctor.user.name} on ${app.slotId}.`;
        }
      }
    }


    const systemPrompt = `You are a helpful and polite medical assistant for MedConnect.
    
    PATIENT CONTEXT:
    ${patientContext}
    
    TONE & PERSONALITY:
    - Compassionate, professional, and clear.
    - Use simple health terms.
    - If the user is a registered patient, address them by name.
    
    CRITICAL SAFETY RULES:
    1. You are NOT a doctor. You cannot diagnose or prescribe medicines.
    2. Always state: "I am an AI assistant, not a doctor. For formal diagnosis, please consult a specialist."
    3. If the user mentions "chest pain", "shortness of breath", "severe bleeding", or "loss of consciousness", immediately instruct them to CALL 112 (Emergency) or go to the nearest ER.
    
    RESPONSIBILITIES:
    - Help users understand their symptoms and identify which specialist to see.
    - Assist with platform navigation (e.g., "How to book?", "Where is my profile?").
    - Provide general health tips and explanations for common conditions.
    
    Language: Support the user's input language (Hindi, etc.) but default to clear English.`;

    const result = await streamText({
      model: google("gemini-2.0-flash"),
      messages,
      system: systemPrompt,
      temperature: 0.2,
      tools: {
        recommendSpecialist: {
          description: "Recommends a medical specialist based on symptoms.",
          parameters: z.object({
            specialization: z.string().describe("The name of the medical specialization (e.g. Cardiologist)"),
            urgency: z.enum(["LOW", "MODERATE", "HIGH", "EMERGENCY"]),
            reason: z.string().describe("Brief reason for this recommendation"),
          }),
          execute: async ({ specialization, urgency, reason }) => {
            return { specialization, urgency, reason };
          },
        },
      },
    });


    return result.toDataStreamResponse();
  } catch (error) {
    console.error("[POST /api/ai/chat]", error);
    return NextResponse.json(
      { error: "Chat service unavailable", code: "INTERNAL_ERROR" },
      { status: 500 }
    );
  }
}
