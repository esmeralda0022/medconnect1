# AI Engine — MedConnect

> Google Gemini integration for symptom analysis, chat assistant, and doctor profile embeddings.

---

## Table of Contents

- [Architecture Overview](#architecture-overview)
- [Symptom Analysis](#symptom-analysis)
- [Chat Assistant](#chat-assistant)
- [Doctor Embeddings](#doctor-embeddings)
- [Prompt Engineering](#prompt-engineering)

---

## Architecture Overview

MedConnect uses a **single AI provider** — Google Gemini — via the Vercel AI SDK (`@ai-sdk/google`).

```mermaid
flowchart TD
    INPUT["Patient Input<br/>(text symptoms / chat message)"]
    
    INPUT --> ROUTE{Route Type}
    
    ROUTE -->|"/api/ai/symptoms"| SYM["POST /api/ai/symptoms<br/>Gemini 1.5-Flash<br/>Structured output via Zod"]
    ROUTE -->|"/api/ai/chat"| CHAT["POST /api/ai/chat<br/>Gemini 1.5-Flash<br/>Conversational"]
    
    SYM --> RESULT["{ urgency, specializations,<br/>redFlags, followUpQuestions }"]
    CHAT --> REPLY["{ reply: string }"]
    
    EMBED["Background / On-demand<br/>Gemini text-embedding-004<br/>Doctor profile embeddings"] --> PGVEC["pgvector in Neon<br/>Stored as Float[]"]
    PGVEC -->|"Semantic search"| DOCTORS["GET /api/doctors<br/>Ranked by cosine similarity"]
```

**Models Used:**

| Use Case | Model | SDK Method |
|----------|-------|------------|
| Symptom Analysis | `gemini-1.5-flash` | `generateObject` (structured Zod) |
| Chat Assistant | `gemini-1.5-flash` | `generateText` (conversational) |
| Doctor Embeddings | `text-embedding-004` | `embed` |

---

## Symptom Analysis

### Endpoint: `POST /api/ai/symptoms`

Uses `generateObject` with a Zod schema for reliable structured output — no JSON parsing errors.

### Implementation

```typescript
// src/app/api/ai/symptoms/route.ts
import { generateObject } from 'ai';
import { google } from '@ai-sdk/google';
import { z } from 'zod';

const SymptomAnalysisSchema = z.object({
  symptoms: z.array(z.string()).describe('Extracted symptoms list'),
  urgency: z.enum(['LOW', 'MODERATE', 'HIGH', 'EMERGENCY']),
  specializations: z.array(z.string()).describe('Recommended specialists, ranked'),
  bodySystem: z.string().describe('Primary body system affected'),
  redFlags: z.array(z.string()).describe('Warning signs requiring immediate attention'),
  followUpQuestions: z.array(z.string()).optional(),
});

const { object } = await generateObject({
  model: google('gemini-1.5-flash'),
  schema: SymptomAnalysisSchema,
  system: SYMPTOM_SYSTEM_PROMPT,
  prompt: userInput,
  temperature: 0.1, // Low temperature for medical accuracy
});
```

### Urgency Classification

| Level | Criteria | UI Action |
|-------|----------|-----------|
| `LOW` | Non-urgent, can wait days | Standard booking flow |
| `MODERATE` | Should see doctor within 24–48h | Priority flag shown |
| `HIGH` | Needs attention today | Urgent tag + same-day filter |
| `EMERGENCY` | Life-threatening symptoms | Emergency CTA: "Call 112" |

---

## Chat Assistant

### Endpoint: `POST /api/ai/chat`

The floating `AIChatButton` (bottom-right on all pages) provides a persistent health conversation. History is passed on each request for multi-turn context.

### Implementation

```typescript
// src/app/api/ai/chat/route.ts
import { generateText } from 'ai';
import { google } from '@ai-sdk/google';

const { text } = await generateText({
  model: google('gemini-1.5-flash'),
  system: HEALTH_CHAT_SYSTEM_PROMPT,
  messages: [
    ...history,            // Previous turns from client
    { role: 'user', content: message }
  ],
  maxTokens: 512,
  temperature: 0.3,
});
```

### Chat System Prompt

```
You are a helpful health assistant for MedConnect, an Indian healthcare platform.
Your role: answer general health questions, explain medical terms, help patients
prepare for appointments, and recommend when to seek care.

RULES:
1. You are NOT diagnosing. Remind users to consult a doctor for medical decisions.
2. For emergency symptoms (chest pain, severe bleeding, loss of consciousness),
   always recommend calling 112 or going to the nearest emergency room.
3. Keep responses concise and in plain language.
4. Support English. If user writes in another language, respond in that language.
5. Never recommend specific medications or dosages.
```

---

## Doctor Embeddings

Doctor profiles are embedded using **Gemini `text-embedding-004`** to enable semantic search — matching symptoms to doctors beyond keyword matching.

### What Gets Embedded

```typescript
const profileText = [
  doctor.specializations.join(', '),
  doctor.about || '',
  doctor.qualifications.join(', '),
].join(' ');
```

### Storage

Embeddings are stored in the `DoctorProfile` model (or a separate `Embedding` table) as a `Float[]` array, queried via pgvector's cosine similarity operator (`<=>`) in Neon PostgreSQL.

### Embedding Generation

```typescript
// src/lib/embeddings.ts
import { google } from '@ai-sdk/google';
import { embed } from 'ai';

export async function generateEmbedding(text: string): Promise<number[]> {
  const { embedding } = await embed({
    model: google.textEmbeddingModel('text-embedding-004'),
    value: text,
  });
  return embedding;
}
```

### Semantic Doctor Search

When a patient searches with a symptom description (e.g., "knee pain"), the query is embedded and compared against all doctor embeddings:

```sql
SELECT d.*, 
  1 - (d.embedding <=> $query_embedding) AS similarity_score
FROM "DoctorProfile" d
WHERE 1 - (d.embedding <=> $query_embedding) > 0.65
ORDER BY similarity_score DESC
LIMIT 20;
```

Combined with text search on `specializations` and `city` filters for composite ranking.

---

## Prompt Engineering

### Symptom Analysis System Prompt

```
You are a medical triage assistant for MedConnect, an Indian healthcare platform.
Your job: analyze patient symptoms and route to the right medical specialist.

CRITICAL RULES:
1. You are NOT diagnosing. You are ROUTING to the right specialist.
2. Always err on the side of caution with urgency levels.
3. If symptoms suggest emergency (chest pain + breathlessness, severe bleeding,
   loss of consciousness, stroke symptoms), set urgency to EMERGENCY.
4. Extract specific symptoms from vague descriptions.
5. Recommend 2–3 specializations, ranked by relevance.
6. Specialization examples: General Physician, Cardiologist, Neurologist,
   Orthopedic, Dermatologist, Gynecologist, ENT, Ophthalmologist, Dentist,
   Psychiatrist, Pulmonologist, Endocrinologist, Gastroenterologist, Urologist.
7. Keep redFlags actionable — what should the patient do RIGHT NOW.
```

### Design Principles

1. **Low temperature (0.1)** for symptom analysis — medical accuracy over creativity
2. **Structured output via Zod** — no JSON parsing failures in production
3. **Conversational (0.3)** for chat — warmer, more natural responses
4. **System prompt injection** — clear role boundaries prevent hallucination of diagnoses
5. **Max tokens capped** at 512 for chat responses — keeps answers actionable, not overwhelming

---

## Error Handling

| Scenario | Behavior |
|----------|----------|
| Gemini quota exceeded (429) | Return 503 with `{ error: "AI service temporarily unavailable" }` |
| Schema validation failure | Return 400 with validation details |
| Empty symptoms input | Return 400 immediately (no AI call) |
| Timeout (>15s) | Return 504 |

> **Note:** The original architecture planned a multi-model cascade (Gemini → Groq → Ollama). The current implementation uses Gemini exclusively. Groq fallback can be re-enabled by installing `@ai-sdk/groq` and adding cascade logic in `route.ts`.

---

## Cost Analysis

### Free Tier Capacity (Gemini)

| Resource | Gemini 1.5-Flash Free Tier |
|----------|---------------------------|
| Requests per minute | 15 RPM |
| Requests per day | 1,500 RPD |
| Tokens per minute | 1M TPM |

At **1,500 symptom analyses/day** and **chat messages**, the free tier supports approximately:
- ~500 unique patients/day running symptom analysis
- Unlimited chat messages (cached at client side between requests)

### When to Upgrade

| Trigger | Action | Cost |
|---------|--------|------|
| >1,500 AI requests/day | Add paid Gemini credits | ~$0.075/1M tokens |
| Need faster responses | Upgrade to Gemini Pro | ~$3.50/1M tokens |
| Cache common queries | Add Redis (Upstash) | ~$0/free → $10/mo |
