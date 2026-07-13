/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars */
import { google } from "@ai-sdk/google";
import { embed, embedMany } from "ai";

const model = google.textEmbeddingModel("text-embedding-004");

/**
 * Generate a single embedding vector (768 dimensions)
 */
export async function generateEmbedding(text: string): Promise<number[]> {
  try {
    const { embedding } = await embed({
      model: model as any,
      value: text.replace(/\n/g, " "),
    });
    return embedding;
  } catch (error) {
    console.error("[Embeddings] Single generation failed:", error);
    throw error;
  }
}

/**
 * Generate multiple embeddings in batch
 */
export async function generateEmbeddings(texts: string[]): Promise<number[][]> {
  try {
    const { embeddings } = await embedMany({
      model: model as any,
      values: texts.map((t) => t.replace(/\n/g, " ")),
    });
    return embeddings;
  } catch (error) {
    console.error("[Embeddings] Batch generation failed:", error);
    throw error;
  }
}

/**
 * Create a searchable string for a doctor profile to embed
 */
export function getDoctorSearchString(doctor: {
  name: string;
  specializations: string[];
  qualifications: string[];
  about?: string | null;
  experience: number;
  city?: string | null;
}) {
  return `
    Doctor Name: ${doctor.name}
    Specializations: ${doctor.specializations.join(", ")}
    Expertise: ${doctor.about || ""}
    Experience: ${doctor.experience} years
    Qualifications: ${doctor.qualifications.join(", ")}
    Location: ${doctor.city || ""}
  `.trim();
}
