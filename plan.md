# Zero Investment Tech Stack Recommendation — MedConnect (Updated 2025)

Your plan is exceptional. Here's the **optimized, battle-tested stack** that delivers maximum output at **$0 cost** until you hit 5K+ active users.

---

## 🎯 **RECOMMENDED ZERO-INVESTMENT STACK**

### **Core Infrastructure (100% Free)**

| Component | Choice | Free Tier Limits | Why This Wins |
|-----------|--------|------------------|---------------|
| **Base Platform** | **Cal.com (AGPL-3.0)** | Unlimited | 25K stars, multi-tenant, API-first, battle-tested booking engine |
| **Database** | **Supabase PostgreSQL** | 500MB, 50K monthly active users, unlimited API requests | Includes Auth, Storage, Realtime, Edge Functions — eliminates 3 services |
| **ORM** | **Prisma** | N/A | Type-safe migrations, works perfectly with Supabase |
| **Authentication** | **Supabase Auth** | Unlimited (50K MAU) | Built-in Phone OTP, Social logins, RLS integration — **eliminates separate auth service** |
| **Hosting** | **Vercel Hobby** + **Cloudflare Pages (fallback)** | Vercel: 100GB bandwidth; Cloudflare: unlimited bandwidth | Vercel for frontend/API; Cloudflare as CDN + fallback |
| **File Storage** | **Supabase Storage** | 1GB, 50MB file size limit | S3-compatible, integrated RLS, no egress fees on free tier |
| **Search** | **PostgreSQL Full-Text + pg_trgm** | Unlimited | Trigram similarity + full-text is production-grade for MVP; upgrade to Typesense Cloud (28K docs free) later |
| **Cache** | **Upstash Redis** | 10K commands/day, 256MB | Serverless Redis, perfect for Vercel Edge; fallback to in-memory LRU |
| **Edge Functions** | **Supabase Edge Functions** | 500K invocations/month, 2M total | Deno-based, perfect for webhooks & background tasks |

**Key Change from Original**: Switched from NextAuth.js to **Supabase Auth** — since you're already on Supabase, this eliminates a dependency, gives you native RLS integration, built-in Phone OTP (no custom provider needed), and handles session management with zero additional config.

---

### **AI Stack (Free Tier Mastery — 2025 Updated)**

| Component | Choice | Free Tier Limits | Cost-Saving Strategy |
|-----------|--------|------------------|---------------------|
| **Primary LLM** | **Google Gemini 2.0 Flash** | 15 RPM, 1M TPM, 1500 RPD | **Best free tier in 2025**. Multimodal (text+image), faster than 1.5 Flash. Cache common symptom queries (70%+ hit rate) |
| **Fallback LLM** | **Gemini 1.5 Flash** (when 2.0 quota hit) | Same limits, separate quota | Use as overflow before hitting paid tier |
| **Emergency Fallback** | **Groq (Llama 3.3 70B)** | 30 RPM, 6K RPD, 100K tokens/min | Fastest inference speed; use when both Gemini quotas exhausted |
| **Local Fallback** | **Ollama (Llama 3.2 3B)** | Self-hosted | Run on dev machine for testing; Fly.io free tier for prod fallback |
| **Voice-to-Text** | **Web Speech API** | Unlimited client-side | Browser-native, zero server cost, supports Hindi + regional languages |
| **Text-to-Voice** | **SpeechSynthesis API** | Unlimited client-side | Browser-native; upgrade to ElevenLabs (10K chars free) for premium voices |
| **Vector Search** | **pgvector (Supabase)** | Included with PostgreSQL | Store doctor embeddings + symptom embeddings directly in DB |
| **Embeddings** | **Gemini text-embedding-004** | Free (included with Gemini API) | 768-dim embeddings, no separate API key needed |
| **AI Framework** | **Vercel AI SDK 4.0** | Unlimited | Unified streaming interface, tool calling, easy model switching |
| **Structured Output** | **Zod + AI SDK** | N/A | Type-safe JSON responses from LLMs — no more parsing failures |

**AI Cost Projection with Multi-Model Cascade**:
```
Request Flow:
1. Check Redis cache (key: hash of symptom text) → 70% hit rate
2. Cache miss → Gemini 2.0 Flash (1500 RPD free)
3. Quota exceeded → Gemini 1.5 Flash (1500 RPD free)
4. Both exceeded → Groq Llama 3.3 (6000 RPD free)

Total free daily capacity: ~9,000 AI requests
With 70% cache hit: supports ~30,000 user symptom queries/day
Monthly cost: $0
```

---

### **Communication Stack (Free Tier — 2025 Updated)**

| Component | Choice | Free Tier Limits | Implementation Strategy |
|-----------|--------|------------------|------------------------|
| **WhatsApp** | **Meta Cloud API (v21.0)** | 1K service conversations/month + unlimited user-initiated | Use for booking confirmations only; direct users to web app for symptom input |
| **SMS (OTP)** | **Supabase Auth Phone** | Included (uses Twilio/Vonage under hood — you configure) | Built into Supabase Auth; configure Twilio ($15.50 free credit) or MessageBird |
| **Email** | **Resend** | 100 emails/day, 3K/month | Transactional emails only; WhatsApp for rest |
| **Push Notifications** | **Firebase Cloud Messaging** | Unlimited | Completely free, no limits, works with PWA |
| **In-App Realtime** | **Supabase Realtime** | Included (200 concurrent connections) | Live appointment updates, doctor availability changes |

**Communication Cost**: **$0/month** for first 1K users (Twilio free credit covers OTP SMS for ~3 months)

---

### **Maps & Location (Completely Free)**

| Component | Choice | Why |
|-----------|--------|-----|
| **Maps UI** | **Leaflet + React Leaflet** | Open-source, no API keys needed, lightweight |
| **Geocoding** | **Nominatim API** (rate-limited) + **Supabase Edge Function cache** | Free, OSM-based; cache results to respect rate limits |
| **Reverse Geocoding** | **Browser Geolocation API** + **Nominatim** | Auto-detect patient location, zero API cost |
| **Distance Calc** | **PostGIS + Haversine** | Calculate in DB queries, zero external API calls |
| **Tile Provider** | **OpenStreetMap / CartoDB** | Free tile servers, no API key needed |

---

### **Video Consultation (Free Tier — 2025 Updated)**

| Component | Choice | Free Tier Limits | Strategy |
|-----------|--------|------------------|----------|
| **Primary** | **Daily.co** | 2K participant minutes/month | ~40 consultations/month (assuming 25 min each). Priority for urgent cases |
| **Fallback** | **Jitsi Meet (8x8)** | Self-hosted: unlimited; Hosted: 25 users/room | Embed via iframe; host on Fly.io when Daily.co limit approaches |
| **Screen Share** | **Built into Daily.co/Jitsi** | Included | For sharing reports/prescriptions during consult |

**Video Strategy**: Show video option only for HIGH/EMERGENCY urgency appointments. For LOW/MODERATE, default to in-person. When Daily.co limit approaches (>80%), gracefully degrade to Jitsi.

---

### **Monitoring & Analytics (Free Tier)**

| Component | Choice | Free Tier Limits | Purpose |
|-----------|--------|------------------|---------|
| **Error Tracking** | **Sentry** | 5K errors/month | Catch production bugs before users report them |
| **Analytics** | **PostHog Cloud** | 1M events/month | Product analytics, funnels, session replay |
| **Uptime** | **UptimeRobot** | 50 monitors, 5-min checks | Monitor API, DB, and critical endpoints |
| **Logging** | **Axiom** | 500GB ingest/month | Structured logs from Edge Functions + API routes |
| **Performance** | **Vercel Analytics** | Included with Hobby | Core Web Vitals, route-level performance |

---

### **Payments (Only Paid Component — Revenue-Funded)**

| Component | Choice | Cost | Strategy |
|-----------|--------|------|----------|
| **Payments** | **Razorpay** | 2% per transaction (no setup fee) | **Pass fee to doctors** (they absorb it). You pay nothing upfront. |
| **Subscription Billing** | **Razorpay Subscriptions** | Same 2% | For Doctor Pro / Hospital plans (Phase 2 monetization) |

---

## 🏗️ **REVISED ARCHITECTURE (Zero Cost — 2025)**

```
┌─────────────────────────────────────────────────────────────────┐
│           ENTRY CHANNELS (Free)                                  │
├─────────────────────────────────────────────────────────────────┤
│ 🌐 Next.js 15 PWA (Vercel)  │  💬 WhatsApp (Meta Cloud API)   │
│ 🎙️ Web Speech API (Browser) │  📱 Capacitor Mobile (PWA wrap)  │
│ 🔔 Firebase FCM (Push)      │  📧 Resend (Email)              │
└──────────────────────┬──────────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────────┐
│           API LAYER (Next.js 15 on Vercel)                      │
│                                                                  │
│  ┌──────────────┐  ┌──────────────┐  ┌───────────────────────┐  │
│  │ Supabase Auth│  │ Rate Limiting│  │ Edge Middleware       │  │
│  │ (Phone OTP,  │  │ (Upstash     │  │ (Geo-routing,        │  │
│  │  RLS, JWT)   │  │  @upstash/   │  │  A/B testing)        │  │
│  │              │  │  ratelimit)  │  │                       │  │
│  └──────────────┘  └──────────────┘  └───────────────────────┘  │
└──────────────┬──────────────────────┬───────────────────────────┘
               │                      │
    ┌──────────▼────────┐  ┌─────────▼─────────────────┐
    │  CORE BOOKING     │  │   AI ENGINE                │
    │  (Cal.com Fork)   │  │                            │
    │                   │  │  ┌─────────────────────┐   │
    │  • Slot CRUD      │  │  │ Model Cascade:      │   │
    │  • Calendar Sync  │  │  │ 1. Redis Cache      │   │
    │  • Buffer Times   │  │  │ 2. Gemini 2.0 Flash │   │
    │  • Recurring      │  │  │ 3. Gemini 1.5 Flash │   │
    │  • Notifications  │  │  │ 4. Groq Llama 3.3   │   │
    │                   │  │  └─────────────────────┘   │
    │                   │  │                            │
    │                   │  │  • pgvector (embeddings)   │
    │                   │  │  • Vercel AI SDK 4.0       │
    │                   │  │  • Zod structured output   │
    └──────────┬────────┘  └─────────┬─────────────────┘
               │                     │
               └──────────┬──────────┘
                          ▼
┌─────────────────────────────────────────────────────────────────┐
│           DATABASE LAYER (Supabase — Single Source of Truth)    │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌────────────────┐  ┌────────────────┐  ┌──────────────────┐   │
│  │ PostgreSQL     │  │ PostGIS        │  │ pgvector         │   │
│  │ (Core data,    │  │ (Geo queries,  │  │ (Doctor &        │   │
│  │  RLS policies) │  │  proximity)    │  │  symptom embeds) │   │
│  └────────────────┘  └────────────────┘  └──────────────────┘   │
│                                                                  │
│  ┌────────────────┐  ┌────────────────┐  ┌──────────────────┐   │
│  │ Supabase Auth  │  │ Supabase       │  │ Supabase Edge    │   │
│  │ (Users, OTP,   │  │ Storage        │  │ Functions        │   │
│  │  sessions)     │  │ (1GB files)    │  │ (webhooks, cron) │   │
│  └────────────────┘  └────────────────┘  └──────────────────┘   │
│                                                                  │
│  ┌────────────────┐                                              │
│  │ Supabase       │                                              │
│  │ Realtime       │  ← Live appointment updates, slot changes   │
│  │ (WebSocket)    │                                              │
│  └────────────────┘                                              │
└─────────────────────────────────────────────────────────────────┘
                          │
            ┌─────────────┼──────────────┐
            ▼             ▼              ▼
┌────────────────────┐ ┌──────────────┐ ┌────────────────────┐
│  Notifications     │ │  Analytics   │ │  Cache             │
├────────────────────┤ ├──────────────┤ ├────────────────────┤
│ 📧 Resend (email)  │ │ PostHog Cloud│ │ Upstash Redis      │
│ 💬 Meta WhatsApp   │ │ (1M events)  │ │ (10K cmds/day)     │
│ 📲 Firebase FCM    │ │ Sentry (5K)  │ │                    │
│ 🔔 Supabase        │ │ Axiom (logs) │ │ AI response cache  │
│    Realtime        │ │              │ │ Session store      │
└────────────────────┘ └──────────────┘ └────────────────────┘
```

---

## 🚀 **12-WEEK ZERO-COST LAUNCH PLAN (Updated)**

### **Sprint 1: Foundation (Weeks 1-2) — $0**

```
Day 1:
  ☐ Create Supabase project (enable PostGIS, pgvector extensions)
  ☐ Get API keys: Gemini, Groq, Resend, Upstash
  ☐ Fork Cal.com → `medconnect` repo

Day 2:
  ☐ Strip Cal.com to core booking engine only
  ☐ Remove: Cal.com auth, billing, teams (replace with custom)
  ☐ Keep: Slot management, calendar logic, booking engine

Day 3-4:
  ☐ Prisma schema: User, DoctorProfile, HospitalProfile,
    PatientProfile, DoctorSlot, Appointment, Review
  ☐ Supabase RLS policies for all tables
  ☐ Role-based access: PATIENT, DOCTOR, HOSPITAL, ADMIN, AUDITOR

Day 5:
  ☐ Supabase Auth setup: Phone OTP + Google OAuth
  ☐ Auth middleware in Next.js (server components + API routes)
  ☐ Session management with Supabase client

Day 6:
  ☐ Deploy to Vercel Hobby (connect GitHub repo)
  ☐ Environment variables configured
  ☐ CI/CD: GitHub Actions for lint + type-check + Prisma validate

Day 7:
  ☐ Landing page with symptom search bar
  ☐ Voice input button (Web Speech API)
  ☐ Quick symptom chips: [Fever] [Heart] [Skin] [Dental]
  ☐ Role-based registration CTAs
```

**Architecture Decision Log**:
- ✅ **Supabase Auth** over NextAuth → native RLS integration, built-in phone OTP, fewer dependencies
- ✅ **Keep Prisma** alongside Supabase → type-safe queries, migration management, IDE autocomplete
- ✅ **Server Components** by default → reduce client bundle, faster TTI

---

### **Sprint 2: Core Booking (Weeks 3-4) — $0**

```
Week 3:
  ☐ Doctor profile CRUD (create, read, update)
  ☐ Doctor registration multi-step form (shadcn/ui + react-hook-form)
  ☐ Medical registration number verification (manual for MVP)
  ☐ Slot management system (inherit from Cal.com core)
    - Daily/weekly recurring slots
    - Buffer time between appointments
    - Blocked time ranges

Week 4:
  ☐ PostgreSQL full-text search + pg_trgm trigram similarity
    - Search by doctor name, specialization, hospital
    - Fuzzy matching for typos
  ☐ PostGIS proximity search (find doctors within X km)
  ☐ Appointment booking flow (select doctor → pick slot → confirm)
  ☐ Supabase Storage for document uploads (doctor certs, patient reports)
  ☐ Resend for email confirmations (100/day limit)
  ☐ Supabase Realtime for live slot updates (prevent double-booking)
```

**Search Implementation** (replaces Meilisearch):
```sql
-- Enable extensions
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE EXTENSION IF NOT EXISTS unaccent;

-- Create search index
CREATE INDEX idx_doctor_search ON doctor_profiles
  USING GIN (
    (name || ' ' || array_to_string(specializations, ' ') || ' ' || array_to_string(symptoms, ' '))
    gin_trgm_ops
  );

-- Search query with fuzzy matching + ranking
SELECT *, 
  similarity(name || ' ' || array_to_string(specializations, ' '), $1) AS sim_score,
  ts_rank(
    to_tsvector('english', name || ' ' || array_to_string(specializations, ' ')),
    plainto_tsquery('english', $1)
  ) AS ts_score
FROM doctor_profiles
WHERE 
  similarity(name || ' ' || array_to_string(specializations, ' '), $1) > 0.1
  OR to_tsvector('english', name || ' ' || array_to_string(specializations, ' ')) 
     @@ plainto_tsquery('english', $1)
ORDER BY (sim_score * 0.4 + ts_score * 0.6) DESC
LIMIT 20;
```

---

### **Sprint 3: AI Integration (Weeks 5-6) — $0**

```
Week 5:
  ☐ AI symptom analyzer with multi-model cascade
  ☐ Redis caching layer (symptom hash → result, 24hr TTL)
  ☐ Structured output with Zod schemas (no JSON parsing failures)
  ☐ pgvector doctor embedding storage
  ☐ Embedding generation for doctor profiles (Gemini text-embedding-004)

Week 6:
  ☐ Doctor ranking algorithm (specialization + rating + proximity + availability + price)
  ☐ Web Speech API integration for voice symptom input
  ☐ Conversational symptom collection (multi-turn if input is vague)
  ☐ Sentiment analysis for reviews (Gemini Flash — batch process)
  ☐ Red flag detection (emergency symptoms → immediate CTA)
```

**AI Cascade Implementation**:
```typescript
// lib/ai/symptom-analyzer.ts
import { generateObject } from 'ai';
import { google } from '@ai-sdk/google';
import { createGroq } from '@ai-sdk/groq';
import { z } from 'zod';
import { Redis } from '@upstash/redis';
import { createHash } from 'crypto';

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_URL!,
  token: process.env.UPSTASH_REDIS_TOKEN!,
});

const SymptomAnalysisSchema = z.object({
  symptoms: z.array(z.string()).describe('Extracted symptom list'),
  urgency: z.enum(['LOW', 'MODERATE', 'HIGH', 'EMERGENCY']),
  specializations: z.array(z.string()).describe('Ranked specialist types'),
  bodySystem: z.string(),
  redFlags: z.array(z.string()),
  followUpQuestions: z.array(z.string()).optional(),
});

type SymptomAnalysis = z.infer<typeof SymptomAnalysisSchema>;

const SYSTEM_PROMPT = `You are a medical triage assistant. Analyze patient symptoms and route to the right specialist.
IMPORTANT: You are NOT diagnosing. You are routing to the right specialist.
Always err on the side of caution with urgency levels.
Support input in any language.`;

const MODELS = [
  google('gemini-2.0-flash'),        // Primary: best free tier
  google('gemini-1.5-flash'),        // Fallback 1: separate quota
  createGroq()('llama-3.3-70b-versatile'), // Fallback 2: Groq free
];

export async function analyzeSymptoms(userInput: string): Promise<SymptomAnalysis> {
  // Step 1: Check cache
  const cacheKey = `symptoms:${createHash('md5').update(userInput.toLowerCase().trim()).digest('hex')}`;
  const cached = await redis.get<SymptomAnalysis>(cacheKey);
  if (cached) return cached;

  // Step 2: Try models in cascade
  let lastError: Error | null = null;
  
  for (const model of MODELS) {
    try {
      const { object } = await generateObject({
        model,
        schema: SymptomAnalysisSchema,
        system: SYSTEM_PROMPT,
        prompt: userInput,
        temperature: 0.1,
      });

      // Step 3: Cache result (24hr TTL)
      await redis.setex(cacheKey, 86400, object);
      return object;
    } catch (error) {
      lastError = error as Error;
      console.warn(`Model ${model.modelId} failed, trying next...`, error);
      continue;
    }
  }

  throw new Error(`All AI models exhausted: ${lastError?.message}`);
}
```

**Caching Strategy (Enhanced)**:
```typescript
// Pre-populate common symptom mappings (seed data)
const COMMON_MAPPINGS: Record<string, Partial<SymptomAnalysis>> = {
  'fever': { specializations: ['General Physician', 'Infectious Disease'], urgency: 'LOW' },
  'chest pain': { specializations: ['Cardiologist', 'Pulmonologist'], urgency: 'HIGH' },
  'headache': { specializations: ['General Physician', 'Neurologist'], urgency: 'LOW' },
  'skin rash': { specializations: ['Dermatologist', 'Allergist'], urgency: 'LOW' },
  'tooth pain': { specializations: ['Dentist'], urgency: 'MODERATE' },
  'eye problem': { specializations: ['Ophthalmologist'], urgency: 'MODERATE' },
  // ... 50+ common mappings
};

// Seed these into Redis on startup
async function seedCommonMappings() {
  for (const [symptom, mapping] of Object.entries(COMMON_MAPPINGS)) {
    const key = `symptoms:${createHash('md5').update(symptom).digest('hex')}`;
    await redis.setex(key, 604800, mapping); // 7-day TTL for seeded data
  }
}
```

---

### **Sprint 4: Multi-Channel (Weeks 7-8) — $0**

```
Week 7:
  ☐ Meta Cloud API WhatsApp webhook (Supabase Edge Function)
  ☐ WhatsApp conversation flow: welcome → symptoms → AI → doctor list → book
  ☐ Interactive buttons & list messages (Meta API v21.0)
  ☐ Conversation state management (Redis or Supabase table)

Week 8:
  ☐ Hospital registration & dashboard
  ☐ Hospital admin: manage doctors, view analytics, respond to reviews
  ☐ Admin approval workflow (doctor/hospital verification queue)
  ☐ PWA setup: manifest.json, service worker, offline support
  ☐ Install prompt on mobile browsers
```

**WhatsApp Flow (Updated for Meta Cloud API v21.0)**:
```typescript
// supabase/functions/whatsapp-webhook/index.ts (Edge Function)

import { analyzeSymptoms, rankDoctors } from './ai.ts';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_KEY')!
);

Deno.serve(async (req) => {
  if (req.method === 'GET') {
    // Webhook verification
    const url = new URL(req.url);
    const mode = url.searchParams.get('hub.mode');
    const token = url.searchParams.get('hub.verify_token');
    const challenge = url.searchParams.get('hub.challenge');
    
    if (mode === 'subscribe' && token === Deno.env.get('WA_VERIFY_TOKEN')) {
      return new Response(challenge, { status: 200 });
    }
    return new Response('Forbidden', { status: 403 });
  }

  const body = await req.json();
  const message = body.entry?.[0]?.changes?.[0]?.value?.messages?.[0];
  if (!message) return new Response('OK', { status: 200 });

  const phone = message.from;
  const text = message.text?.body || message.interactive?.button_reply?.id || '';

  // Get conversation state from Supabase
  const { data: session } = await supabase
    .from('wa_sessions')
    .select('*')
    .eq('phone', phone)
    .single();

  const state = session?.state || 'WELCOME';

  switch (state) {
    case 'WELCOME':
      await sendWhatsAppInteractive(phone, {
        type: 'button',
        body: {
          text: `👋 Welcome to *MedConnect*!\n\nI can help you find the right doctor instantly.\n\nHow would you like to proceed?`
        },
        action: {
          buttons: [
            { type: 'reply', reply: { id: 'symptoms', title: '🩺 Describe Symptoms' } },
            { type: 'reply', reply: { id: 'specialist', title: '👨‍⚕️ Choose Specialist' } },
            { type: 'reply', reply: { id: 'emergency', title: '🚨 Emergency' } },
          ]
        }
      });
      await upsertState(phone, 'AWAITING_CHOICE');
      break;

    case 'AWAITING_SYMPTOMS':
      const analysis = await analyzeSymptoms(text);
      
      if (analysis.urgency === 'EMERGENCY') {
        await sendWhatsAppText(phone,
          `🚨 *EMERGENCY DETECTED*\n\n` +
          `Please call *112* immediately or visit the nearest ER.\n\n` +
          `Finding nearest available doctor...`
        );
      }

      const matches = await rankDoctors(analysis, await getUserLocation(phone));
      
      await sendWhatsAppInteractive(phone, {
        type: 'list',
        body: {
          text: `Based on your symptoms, I recommend a *${analysis.specializations[0]}*.\n\n` +
                `Urgency: ${urgencyEmoji(analysis.urgency)}\n\n` +
                `Here are the best available doctors:`
        },
        action: {
          button: 'View Doctors',
          sections: [{
            title: 'Recommended Doctors',
            rows: matches.slice(0, 3).map((m, i) => ({
              id: `book_${m.doctorId}`,
              title: `${i+1}. ${m.doctor.name}`,
              description: `⭐${m.doctor.rating} | 📍${m.distance}km | ₹${m.doctor.fee}`,
            })),
          }],
        }
      });
      await upsertState(phone, 'AWAITING_SELECTION', { analysis, matches });
      break;

    // ... booking confirmation, etc.
  }

  return new Response('OK', { status: 200 });
});

async function sendWhatsAppInteractive(to: string, interactive: any) {
  await fetch(`https://graph.facebook.com/v21.0/${Deno.env.get('WA_PHONE_ID')}/messages`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${Deno.env.get('WA_ACCESS_TOKEN')}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      to,
      type: 'interactive',
      interactive,
    }),
  });
}
```

---

### **Sprint 5: Advanced Features (Weeks 9-10) — $0**

```
Week 9:
  ☐ Daily.co video consultation (2K minutes/month)
  ☐ Video room creation on appointment confirmation
  ☐ Graceful degradation to Jitsi when Daily.co limit hit
  ☐ Prescription module (structured form → PDF → Supabase Storage)

Week 10:
  ☐ Firebase FCM push notifications
  ☐ Appointment reminders (1 hour before, 24 hours before)
  ☐ Auditor dashboard (read-only view with Supabase RLS)
  ☐ Review system: post-appointment only, sentiment analysis
  ☐ Follow-up reminder system (based on doctor input)
```

---

### **Sprint 6: Polish & Launch (Weeks 11-12) — $0**

```
Week 11:
  ☐ Sentry error tracking (free tier: 5K errors/month)
  ☐ PostHog analytics integration (1M events/month)
  ☐ UptimeRobot monitoring (50 monitors)
  ☐ Axiom logging for Edge Functions
  ☐ Security audit checklist:
    - RLS policies on ALL tables
    - Input sanitization (DOMPurify for HTML)
    - Rate limiting on all API routes
    - CORS configuration
    - CSP headers
    - SQL injection prevention (Prisma parameterized queries)

Week 12:
  ☐ Performance optimization:
    - Image optimization (next/image + Supabase transform)
    - Code splitting analysis
    - Core Web Vitals < LCP 2.5s, FID 100ms, CLS 0.1
  ☐ Beta launch: 10 doctors (manual onboarding, personal calls)
  ☐ Feedback collection (in-app + WhatsApp)
  ☐ Bug fixes from beta feedback
  ☐ PUBLIC LAUNCH 🚀
    - Product Hunt
    - Launch YC
    - Twitter/X thread
    - Local doctor communities (WhatsApp groups)
```

---

## 💰 **COST PROJECTION: $0 to $500/month (Updated)**

| Milestone | Users | AI Calls/day | WhatsApp/mo | Video Min/mo | Services Cost | AI Cost | **Total** |
|-----------|-------|-------------|-------------|--------------|---------------|---------|-----------|
| **Launch** | 100 | 50 (35 cached) | 200 | 500 | **$0** | **$0** | **$0** |
| **Traction** | 1K | 300 (210 cached) | 800 | 1500 | **$0** | **$0** | **$0** |
| **Growing** | 3K | 800 (560 cached) | 1500 | 2000 | **$0** | **$0** | **$0** |
| **Scaling** | 5K | 1500 (1050 cached) | 2500 | 3000 | **~$30** | **~$20** | **~$50** |
| **Revenue** | 10K | 3000 (2100 cached) | 5000 | 5000 | **~$100** | **~$80** | **~$180** |

**Break-even**: At 50 paid bookings/month (₹500 avg × 10% commission = ₹2,500 ≈ $30), you cover all API costs.

**Where costs kick in** (and what triggers them):
```
Supabase Pro ($25/mo)  → When you need >500MB DB or >1GB storage
Vercel Pro ($20/mo)    → When you need >100GB bandwidth or team features
Upstash Pro ($10/mo)   → When you exceed 10K commands/day
Gemini Paid            → When free tier RPD limits become a bottleneck
Daily.co Paid ($15/mo) → When you need >2K video minutes
Resend Pro ($20/mo)    → When you exceed 100 emails/day
```

---

## ⚡ **AI IDE PROMPTS FOR CURSOR (Updated for 2025 Stack)**

```bash
# PROMPT 1: Supabase Auth + RLS Multi-Tenant Setup
"Set up Supabase Auth with Phone OTP and Google OAuth in Next.js 15 App Router. 
Create a middleware that checks auth state using @supabase/ssr. 
Add RLS policies for tables: users, doctor_profiles, hospital_profiles, 
appointments, reviews. Ensure:
- Patients can only read/update their own data
- Doctors can view their own appointments and patient info for their appointments
- Hospital admins can view all doctors/appointments in their hospital
- Admins can read everything
- Auditors have read-only access to all financial data
Use Prisma for schema management alongside Supabase RLS."

# PROMPT 2: AI Symptom Analyzer with Multi-Model Cascade
"Create a Next.js API route /api/ai/symptoms that implements a multi-model 
cascade using Vercel AI SDK 4.0:
1. Check Upstash Redis cache (key: MD5 hash of normalized input, 24hr TTL)
2. If cache miss, try Google Gemini 2.0 Flash via @ai-sdk/google
3. If quota error, fall back to Gemini 1.5 Flash
4. If both fail, fall back to Groq Llama 3.3 70B via @ai-sdk/groq
5. Use generateObject with Zod schema for type-safe structured output
6. Schema: { symptoms: string[], urgency: enum, specializations: string[], 
   bodySystem: string, redFlags: string[], followUpQuestions?: string[] }
7. Cache successful result in Redis
8. Log model used + latency to console for monitoring
Use proper error boundaries and return appropriate HTTP status codes."

# PROMPT 3: Doctor Search with PostGIS + pgvector
"Create a Supabase RPC function and Next.js API route for doctor search that:
1. Accepts: { query: string, lat: number, lng: number, maxDistance: number, 
   specialization?: string, maxPrice?: number }
2. Uses pg_trgm for fuzzy text matching on doctor name/specialization
3. Uses PostGIS ST_DWithin for distance filtering (in meters)
4. Uses pgvector cosine similarity for symptom-to-doctor embedding matching
5. Returns composite score: spec_match(30%) + rating(25%) + proximity(20%) + 
   availability(15%) + price(10%)
6. Includes next 3 available slots for each doctor
7. Supports pagination with cursor-based approach
Write both the SQL function and the TypeScript API route."

# PROMPT 4: WhatsApp Webhook (Supabase Edge Function)
"Create a Supabase Edge Function at supabase/functions/whatsapp-webhook that:
1. Handles GET for webhook verification (hub.verify_token)
2. Handles POST for incoming messages from Meta Cloud API v21.0
3. Manages conversation state in a Supabase 'wa_sessions' table
4. Implements flow: WELCOME → SYMPTOMS → AI_ANALYSIS → DOCTOR_LIST → BOOKING
5. Uses interactive messages (buttons + lists) per Meta API spec
6. Calls the symptom analysis function for AI matching
7. Creates appointments in the database on confirmation
8. Sends booking confirmation with appointment details
Include proper error handling and message deduplication."

# PROMPT 5: Real-time Slot Management with Supabase Realtime
"Build a doctor slot management system that:
1. Uses Cal.com's core slot logic (recurring slots, buffer times, blocked ranges)
2. Subscribes to Supabase Realtime for live slot updates
3. Prevents double-booking using Supabase RLS + database constraints
4. Shows real-time availability on the patient-facing search page
5. Doctor dashboard: create/edit/delete slots with drag-and-drop (use @dnd-kit)
6. Uses optimistic updates with SWR/React Query for instant UI feedback
7. Implements slot locking (5-min hold when patient starts booking)"

# PROMPT 6: Landing Page with Symptom Search
"Build a landing page at / using Next.js 15 App Router with:
1. Hero: 'Right Doctor. Right Time. Right Diagnosis.'
2. Symptom search bar with:
   - Text input with autocomplete (common symptoms from DB)
   - Voice input button (Web Speech API with visual waveform)
   - Quick chips: [Fever] [Heart] [Skin] [Mental Health] [Dental]
3. 'How it works' section: Describe → AI Matches → Book → Visit
4. Trust signals: doctor count, avg rating, hospital count
5. Role-based CTAs: [I'm a Patient] [I'm a Doctor] [Hospital]
6. Testimonials carousel
7. Footer with WhatsApp number, app download, legal links
Use shadcn/ui + Tailwind + Framer Motion for animations.
Implement as Server Component where possible, Client only for interactive parts.
Add structured data (JSON-LD) for SEO."

# PROMPT 7: Video Consultation with Daily.co + Jitsi Fallback
"Integrate video consultation at /consult/[appointmentId]:
1. Primary: Daily.co Prebuilt UI (daily-js package)
2. Create Daily room via API when appointment is confirmed
3. Track usage: store minutes used in Supabase
4. When monthly usage > 1600 minutes (80% of 2K limit):
   - Show banner 'Switching to alternative video provider'
   - Fall back to Jitsi Meet embedded via iframe
5. Both patient and doctor join from their dashboards
6. Include: waiting room, screen share, chat, recording consent
7. Post-call: prompt doctor to write prescription, prompt patient to review
Handle camera/mic permissions gracefully with clear error messages."

# PROMPT 8: Razorpay Payment Integration
"Integrate Razorpay for appointment payments:
1. Create order on server when patient confirms booking
2. Open Razorpay checkout on client (razorpay.js)
3. Verify payment signature on server (crypto.timingSafeEqual)
4. Update appointment status to CONFIRMED on success
5. Send confirmation via WhatsApp + email + push notification
6. Handle failures: retry logic, refund flow
7. Doctor earnings dashboard: total earned, pending payout, history
8. Store all payment events in an immutable audit_logs table
Use Razorpay Test Mode for development (no real money)."
```

---

## 🎖️ **COMPETITIVE MOAT (2025 Updated)**

| Feature | Practo | Apollo 247 | Doctolib | **MedConnect (You)** |
|---------|--------|------------|----------|----------------------|
| AI Symptom Triage | Basic chatbot | ❌ | ❌ | ✅ **Gemini 2.0 Flash + multi-model cascade** |
| WhatsApp Booking | ❌ | Limited | ❌ | ✅ **Full conversational flow (Meta API)** |
| Voice Input | ❌ | ❌ | ❌ | ✅ **Web Speech API (multilingual)** |
| Video Consult | Paid add-on | Paid | Paid | ✅ **Daily.co free (2K min)** |
| Real-time Slots | ✅ | ✅ | ✅ | ✅ **Supabase Realtime (WebSocket)** |
| AI Doctor Matching | ❌ | ❌ | ❌ | ✅ **pgvector embeddings + composite scoring** |
| Open Source | ❌ | ❌ | ❌ | ✅ **AGPL-3.0 (Cal.com fork)** |
| Structured AI Output | ❌ | ❌ | ❌ | ✅ **Zod + Vercel AI SDK (zero parse errors)** |
| Multi-LLM Fallback | ❌ | ❌ | ❌ | ✅ **3-model cascade (zero downtime)** |
| **Monthly Burn Rate** | ₹5L+/mo | ₹10L+/mo | €50K+/mo | **₹0/mo** |

---

## 🔄 **KEY CHANGES FROM ORIGINAL STACK (Summary)**

| Original | Updated | Reason |
|----------|---------|--------|
| NextAuth.js 5.0 | **Supabase Auth** | Native RLS integration, built-in Phone OTP, one fewer dependency |
| OpenAI GPT-4o | **Gemini 2.0 Flash** | Free tier is 10x more generous; GPT-4o has no free tier |
| Single LLM | **3-model cascade** | Zero AI downtime; 9K+ free requests/day combined |
| Fly.io for services | **Supabase Edge Functions** | Already in Supabase ecosystem; eliminates separate VM management |
| Cloudflare R2 | **Supabase Storage** | Unified platform; integrated RLS; simpler architecture |
| OpenAI Whisper (server) | **Web Speech API (browser)** | Zero server cost, zero latency, works offline |
| ElevenLabs TTS | **SpeechSynthesis API** | Free, browser-native; ElevenLabs for premium tier later |
| Meilisearch | **PostgreSQL pg_trgm + FTS** | One fewer service; sufficient for MVP; upgrade later if needed |
| tRPC | **Server Actions + API Routes** | Next.js 15 native; simpler setup; less boilerplate |
| OpenAI embeddings | **Gemini text-embedding-004** | Free with Gemini API key; no separate billing |

---

## 🎯 **FINAL ANSWER: YOUR 2025 STACK**

```
┌─────────────────────────────────────────────────────────────────┐
│                                                                  │
│  ✅ FORK: Cal.com (AGPL-3.0)                                    │
│  ✅ FRAMEWORK: Next.js 15 (App Router + Server Actions)         │
│  ✅ DB: Supabase PostgreSQL (PostGIS + pgvector + RLS)          │
│  ✅ ORM: Prisma (type-safe, migrations)                         │
│  ✅ AUTH: Supabase Auth (Phone OTP + Social)                    │
│  ✅ AI PRIMARY: Gemini 2.0 Flash (free, cached)                 │
│  ✅ AI FALLBACK: Gemini 1.5 Flash → Groq Llama 3.3 70B         │
│  ✅ AI FRAMEWORK: Vercel AI SDK 4.0 + Zod                      │
│  ✅ EMBEDDINGS: Gemini text-embedding-004 + pgvector            │
│  ✅ SEARCH: PostgreSQL FTS + pg_trgm (fuzzy matching)           │
│  ✅ MAPS: Leaflet + OpenStreetMap + PostGIS                     │
│  ✅ WHATSAPP: Meta Cloud API v21.0 (1K free)                    │
│  ✅ VIDEO: Daily.co (2K min) + Jitsi (fallback)                 │
│  ✅ CACHE: Upstash Redis (10K cmds/day)                         │
│  ✅ STORAGE: Supabase Storage (1GB)                              │
│  ✅ REALTIME: Supabase Realtime (WebSocket)                     │
│  ✅ NOTIFICATIONS: Firebase FCM + Resend + WhatsApp             │
│  ✅ PAYMENTS: Razorpay (2%, revenue-funded)                     │
│  ✅ ANALYTICS: PostHog (1M events) + Sentry (5K errors)         │
│  ✅ HOSTING: Vercel Hobby (100GB bandwidth)                     │
│  ✅ EDGE: Supabase Edge Functions (500K invocations)            │
│  ✅ CI/CD: GitHub Actions                                        │
│  ✅ IDE: Cursor + GitHub Copilot                                 │
│                                                                  │
│  📊 Total services: 15 (all free tier)                           │
│  💵 Launch cost: $0                                              │
│  📈 Break-even: 50 bookings/month                               │
│  🚀 Scale to: 5K users before spending ₹1                       │
│  🤖 AI capacity: 30K symptom queries/day (with caching)         │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## ⚠️ **RISK MITIGATION (What Could Go Wrong)**

| Risk | Probability | Mitigation |
|------|-------------|------------|
| Supabase free tier discontinued | Low | Export via pg_dump; migrate to Neon/Railway in hours |
| Gemini API rate-limited | Medium | 3-model cascade ensures zero downtime |
| Vercel bandwidth exceeded | Medium | Cloudflare Pages as instant fallback (unlimited bandwidth) |
| Cal.com AGPL compliance | Low | Keep fork open-source; proprietary additions as separate service |
| WhatsApp API changes | Medium | Abstract messaging layer; swap to Twilio if needed |
| Daily.co pricing changes | Medium | Jitsi self-hosted as permanent fallback |
| Supabase Auth limitations | Low | Migration path to Clerk/Auth.js if needed (JWT-compatible) |

**Golden Rule**: Every service has a fallback. No single point of failure.