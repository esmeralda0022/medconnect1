# AI Engine — MedConnect

> Multi-model cascade, embedding strategy, caching architecture, and prompt engineering.

---

## Table of Contents

- [Architecture Overview](#architecture-overview)
- [Multi-Model Cascade](#multi-model-cascade)
- [Caching Strategy](#caching-strategy)
- [Embedding & Vector Search](#embedding--vector-search)
- [Prompt Engineering](#prompt-engineering)
- [Voice Input Integration](#voice-input-integration)
- [Cost Analysis](#cost-analysis)

---

## Architecture Overview

```mermaid
flowchart TD
    INPUT["Patient Input<br/>(text/voice)"] --> NORMALIZE["Normalize & Hash"]
    NORMALIZE --> CACHE{"Redis Cache<br/>Hit?"}
    
    CACHE -->|"HIT (70%)"| RESULT["Return Cached Result"]
    CACHE -->|"MISS"| M1["Gemini 2.0 Flash"]
    
    M1 -->|Success| STORE["Cache Result<br/>(24hr TTL)"]
    M1 -->|"Quota Error"| M2["Gemini 1.5 Flash"]
    
    M2 -->|Success| STORE
    M2 -->|"Quota Error"| M3["Groq Llama 3.3 70B"]
    
    M3 -->|Success| STORE
    M3 -->|"All Failed"| ERROR["Error Response"]
    
    STORE --> RESULT
```

---

## Multi-Model Cascade

### Model Selection Rationale

| Priority | Model | Provider | Free Tier | Strengths |
|----------|-------|----------|-----------|-----------|
| 1️⃣ Primary | Gemini 2.0 Flash | Google | 15 RPM, 1,500 RPD, 1M TPM | Best free tier in 2025, multimodal, fast |
| 2️⃣ Fallback | Gemini 1.5 Flash | Google | 15 RPM, 1,500 RPD, 1M TPM | Separate quota pool from 2.0 |
| 3️⃣ Emergency | Llama 3.3 70B | Groq | 30 RPM, 6,000 RPD, 100K TPM | Fastest inference speed |
| 🏠 Local | Llama 3.2 3B | Ollama | Self-hosted, unlimited | Offline testing, zero cost |

**Combined Free Daily Capacity:** ~9,000 AI requests/day

### Implementation Pattern

```typescript
import { generateObject } from 'ai';
import { google } from '@ai-sdk/google';
import { createGroq } from '@ai-sdk/groq';
import { z } from 'zod';

const SymptomAnalysisSchema = z.object({
  symptoms: z.array(z.string()).describe('Extracted symptom list'),
  urgency: z.enum(['LOW', 'MODERATE', 'HIGH', 'EMERGENCY']),
  specializations: z.array(z.string()).describe('Ranked specialist types'),
  bodySystem: z.string(),
  redFlags: z.array(z.string()),
  followUpQuestions: z.array(z.string()).optional(),
});

const MODELS = [
  google('gemini-2.0-flash'),
  google('gemini-1.5-flash'),
  createGroq()('llama-3.3-70b-versatile'),
];

async function analyzeSymptoms(input: string) {
  for (const model of MODELS) {
    try {
      const { object } = await generateObject({
        model,
        schema: SymptomAnalysisSchema,
        system: SYSTEM_PROMPT,
        prompt: input,
        temperature: 0.1,
      });
      return object;
    } catch (error) {
      console.warn(`Model failed, trying next...`, error);
      continue;
    }
  }
  throw new Error('All AI models exhausted');
}
```

### Error Handling

| Error Type | Action |
|-----------|--------|
| Rate limit (429) | Try next model in cascade |
| Quota exceeded | Try next model |
| Timeout (>10s) | Try next model |
| Schema validation fail | Retry same model once, then next |
| All models fail | Return 503 with graceful error message |

---

## Caching Strategy

### Cache Architecture

```
Patient Input → Normalize (lowercase, trim) → MD5 Hash → Redis Key
```

### Cache Layers

| Layer | Key Pattern | TTL | Hit Rate |
|-------|-------------|-----|----------|
| **Seeded Common** | `symptoms:{hash}` | 7 days | ~30% of all queries |
| **AI Response** | `symptoms:{hash}` | 24 hours | ~40% of remaining |
| **Total Cache** | — | — | **~70%** |

### Common Symptom Seed Data

```typescript
const COMMON_MAPPINGS = {
  'fever': { specializations: ['General Physician'], urgency: 'LOW' },
  'chest pain': { specializations: ['Cardiologist'], urgency: 'HIGH' },
  'headache': { specializations: ['General Physician', 'Neurologist'], urgency: 'LOW' },
  'skin rash': { specializations: ['Dermatologist'], urgency: 'LOW' },
  'tooth pain': { specializations: ['Dentist'], urgency: 'MODERATE' },
  // ... 50+ common mappings
};
```

### Redis Configuration

```
Provider: Upstash Redis (serverless)
Free Tier: 10K commands/day, 256MB
Connection: REST API (works from Edge/Serverless)
```

---

## Embedding & Vector Search

### Doctor Profile Embeddings

Each doctor profile is embedded using **Gemini text-embedding-004** (free with API key).

**What gets embedded:**
```
"{specializations} {symptoms} {about} {qualifications}"
```

**Storage:** `pgvector` extension in Supabase PostgreSQL (768-dimensional vectors).

### Composite Doctor Ranking Score

```
Score = spec_match × 0.30    (specialization relevance)
      + rating × 0.25        (doctor rating)
      + proximity × 0.20     (distance to patient)
      + availability × 0.15  (has slots in next 48h)
      + price × 0.10         (consultation fee inverse)
```

### Search Query Flow

```sql
SELECT d.*,
  -- Text similarity (pg_trgm)
  similarity(d.name || ' ' || d.specializations, $query) AS text_score,
  
  -- Semantic similarity (pgvector)
  1 - (d.embedding <=> $query_embedding) AS semantic_score,
  
  -- Distance (PostGIS)
  ST_Distance(d.location, ST_MakePoint($lng, $lat)::geography) AS distance_m

FROM doctor_profiles d
WHERE
  similarity(d.name || ' ' || d.specializations, $query) > 0.1
  OR 1 - (d.embedding <=> $query_embedding) > 0.7
ORDER BY
  (text_score * 0.3 + semantic_score * 0.5 + (1 - distance_m/50000) * 0.2) DESC
LIMIT 20;
```

---

## Prompt Engineering

### System Prompt

```
You are a medical triage assistant for MedConnect, an Indian healthcare platform.
Your job: analyze patient symptoms and route to the right medical specialist.

CRITICAL RULES:
1. You are NOT diagnosing. You are ROUTING to the right specialist.
2. Always err on the side of caution with urgency levels.
3. If symptoms suggest emergency (chest pain + breathlessness, severe bleeding, 
   loss of consciousness), set urgency to EMERGENCY.
4. Support input in any language (Hindi, Tamil, Bengali, etc.)
5. Extract specific symptoms from vague descriptions.
6. Recommend 2-3 specializations, ranked by relevance.
```

### Urgency Level Classification

| Level | Criteria | Patient Action |
|-------|----------|---------------|
| `LOW` | Non-urgent, can wait days | Book regular appointment |
| `MODERATE` | Should see doctor within 24-48h | Book soon, show priority flag |
| `HIGH` | Needs medical attention today | Show urgent tag, filter by availability |
| `EMERGENCY` | Life-threatening | Show emergency CTA: "Call 112", nearest ER |

---

## Voice Input Integration

### Web Speech API (Browser-Native)

```typescript
const recognition = new webkitSpeechRecognition();
recognition.continuous = false;
recognition.interimResults = true;
recognition.lang = 'hi-IN'; // Hindi, or 'en-IN' for English

recognition.onresult = (event) => {
  const transcript = event.results[0][0].transcript;
  // Send transcript to AI symptom analyzer
};
```

**Supported Languages:** English, Hindi, Tamil, Telugu, Bengali, Marathi + 100+ more.

**Cost:** $0 (browser-native, no server processing)

---

## Cost Analysis

### Free Tier Capacity (Monthly)

| Resource | Limit | Usage @ 1K users | Headroom |
|----------|-------|-------------------|----------|
| Gemini 2.0 Flash | 45K req/month | ~9K (after cache) | 36K |
| Gemini 1.5 Flash | 45K req/month | ~0 (overflow only) | 45K |
| Groq | 180K req/month | ~0 (emergency only) | 180K |
| Upstash Redis | 300K cmds/month | ~50K | 250K |
| **Total AI requests** | **270K/month** | **~9K/month** | **261K** |

### When to Upgrade

| Trigger | Estimated Users | Solution | Cost |
|---------|-----------------|----------|------|
| Redis 10K cmds/day hit | ~3K users | Upstash pay-as-you-go | ~$10/mo |
| Gemini RPD exhausted | ~5K users | Add paid Gemini credits | ~$20/mo |
| Need faster responses | ~10K users | Dedicated Groq plan | ~$50/mo |
