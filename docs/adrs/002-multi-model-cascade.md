# ADR-002: Multi-Model AI Cascade

## Status
**Accepted** — 2025-03-29

## Context

MedConnect's core feature is AI symptom analysis → doctor matching. This requires a reliable, low-latency LLM with structured output. The platform must operate at $0/month during MVP.

Single-model dependency risks: quota exhaustion, downtime, vendor lock-in.

## Decision

Implement a **3-model cascade** with Redis caching:

```
Request → Redis Cache (70% hit) → Gemini 2.0 Flash → Gemini 1.5 Flash → Groq Llama 3.3 70B
```

## Rationale

| Approach | Pros | Cons |
|----------|------|------|
| Single Model (GPT-4o) | Simple | No free tier, single point of failure |
| Single Model (Gemini) | Free tier | Quota limits, downtime risk |
| **Multi-Model Cascade** | Zero downtime, 9K+ free RPD | Slightly more complex |

### Why These Models

- **Gemini 2.0 Flash**: Best free tier (1,500 RPD), multimodal, fast
- **Gemini 1.5 Flash**: Separate quota pool — doubles capacity
- **Groq Llama 3.3 70B**: Fastest inference, 6K RPD free, different provider

### Why Zod + Vercel AI SDK

- `generateObject()` with Zod schema = type-safe structured output
- No JSON parsing failures (model generates schema-compliant output)
- Unified interface across all providers via `@ai-sdk/*` packages

## Consequences

### Positive
- **Zero AI downtime**: If one model fails, next one handles it
- **$0 cost**: Combined 9,000 RPD × 70% cache hit = ~30K queries/day free
- **Type safety**: Zod schema guarantees response structure
- **Easy to extend**: Add new models by appending to the array

### Negative
- Slight latency variance between models
- Need to monitor which model is being used (add logging)
- Groq model quality may differ from Gemini for medical context

### Monitoring
Log every AI call: `{ model, latency_ms, cache_hit, input_hash }` → Axiom/PostHog
