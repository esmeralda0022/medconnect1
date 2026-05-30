# Architecture — MedConnect

> System architecture, data flow, infrastructure decisions, and scaling strategy.

---

## Table of Contents

- [High-Level Architecture](#high-level-architecture)
- [System Layers](#system-layers)
- [Data Flow Diagrams](#data-flow-diagrams)
- [Technology Stack](#technology-stack)
- [Infrastructure Topology](#infrastructure-topology)
- [Security Architecture](#security-architecture)
- [Scaling Strategy](#scaling-strategy)

---

## High-Level Architecture

```mermaid
graph TB
    subgraph "Entry Channels"
        WEB["🌐 Next.js 15 PWA<br/>(Vercel)"]
        WA["💬 WhatsApp<br/>(Meta Cloud API)"]
        PWA["📱 Capacitor Mobile<br/>(PWA Wrapper)"]
        VOICE["🎙️ Web Speech API<br/>(Browser Native)"]
    end

    subgraph "API Layer — Next.js 15 on Vercel"
        AUTH["🔐 Supabase Auth<br/>Phone OTP + OAuth"]
        RATE["⚡ Rate Limiting<br/>Upstash @upstash/ratelimit"]
        EDGE["🌍 Edge Middleware<br/>Geo-routing, A/B"]
        API["📡 API Routes<br/>/api/*"]
    end

    subgraph "Core Services"
        BOOKING["📅 Booking Engine<br/>(Cal.com Fork)"]
        AI["🤖 AI Engine<br/>(Multi-Model Cascade)"]
        SEARCH["🔍 Search<br/>(pg_trgm + FTS + pgvector)"]
    end

    subgraph "Database Layer — Supabase"
        PG["🐘 PostgreSQL<br/>(Core Data + RLS)"]
        POSTGIS["🗺️ PostGIS<br/>(Geo Queries)"]
        PGVEC["🧮 pgvector<br/>(Embeddings)"]
        STORAGE["📁 Supabase Storage<br/>(1GB)"]
        RT["⚡ Realtime<br/>(WebSocket)"]
        EDGEFN["⚙️ Edge Functions<br/>(Deno)"]
    end

    subgraph "External Services"
        REDIS["🔴 Upstash Redis"]
        NOTIFY["🔔 Notifications<br/>FCM + Resend + WhatsApp"]
        VIDEO["📹 Video<br/>Daily.co + Jitsi"]
        PAY["💳 Razorpay"]
        MONITOR["📊 Monitoring<br/>Sentry + PostHog + Axiom"]
    end

    WEB --> AUTH
    WA --> EDGEFN
    PWA --> AUTH
    VOICE --> WEB

    AUTH --> API
    RATE --> API
    EDGE --> API

    API --> BOOKING
    API --> AI
    API --> SEARCH

    BOOKING --> PG
    AI --> REDIS
    AI --> PGVEC
    SEARCH --> PG
    SEARCH --> POSTGIS
    SEARCH --> PGVEC

    PG --> RT
    PG --> STORAGE
    EDGEFN --> PG

    API --> NOTIFY
    API --> VIDEO
    API --> PAY
    API --> MONITOR
```

---

## System Layers

### Layer 1: Entry Channels

| Channel | Technology | Cost | Purpose |
|---------|-----------|------|---------|
| Web App | Next.js 15 PWA on Vercel | Free (Hobby) | Primary patient/doctor interface |
| WhatsApp | Meta Cloud API v21.0 | Free (1K convos/mo) | Booking for non-app users |
| Mobile | Capacitor PWA wrapper | Free | Native-like mobile experience |
| Voice | Web Speech API | Free (browser-native) | Symptom input via voice |
| Push | Firebase Cloud Messaging | Free (unlimited) | Appointment reminders |
| Email | Resend | Free (100/day) | Transactional emails |

### Layer 2: API & Middleware

```
Request → Edge Middleware (geo, A/B) → Auth Check (Supabase JWT) → Rate Limit (Upstash) → API Route Handler
```

| Component | Technology | Responsibility |
|-----------|-----------|----------------|
| Authentication | Supabase Auth | Phone OTP, Google OAuth, JWT sessions, RLS integration |
| Rate Limiting | Upstash `@upstash/ratelimit` | Per-user, per-route throttling (sliding window) |
| Edge Middleware | Next.js Middleware | Geo-routing, A/B testing, locale detection |
| API Routes | Next.js App Router | RESTful endpoints under `/api/*` |

### Layer 3: Core Services

| Service | Technology | Notes |
|---------|-----------|-------|
| **Booking Engine** | Cal.com fork (stripped) | Slot CRUD, calendar sync, buffer times, recurring |
| **AI Engine** | Vercel AI SDK 4.0 + Zod | Multi-model cascade with caching |
| **Search Engine** | PostgreSQL FTS + pg_trgm + pgvector | Fuzzy matching, embedding similarity, geo queries |

### Layer 4: Database

Single source of truth: **Supabase PostgreSQL** with extensions.

| Extension | Purpose |
|-----------|---------|
| `pg_trgm` | Trigram-based fuzzy text matching |
| `unaccent` | Accent-insensitive search |
| `PostGIS` | Geospatial queries (proximity search) |
| `pgvector` | Vector embeddings for AI doctor matching |

### Layer 5: External Services

| Service | Provider | Free Tier |
|---------|----------|-----------|
| Cache | Upstash Redis | 10K cmds/day, 256MB |
| Video | Daily.co + Jitsi (fallback) | 2K mins/month |
| Payments | Razorpay | 2% per transaction (no upfront) |
| Notifications | FCM + Resend + WhatsApp | Unlimited + 100/day + 1K/mo |
| Monitoring | Sentry + PostHog + Axiom | 5K errors + 1M events + 500GB logs |
| Uptime | UptimeRobot | 50 monitors |

---

## Data Flow Diagrams

### Patient Symptom → Doctor Booking Flow

```mermaid
sequenceDiagram
    participant P as Patient
    participant UI as Web App
    participant API as API Route
    participant Cache as Redis Cache
    participant AI as AI Engine
    participant DB as PostgreSQL
    participant N as Notifications

    P->>UI: Enters symptoms (text/voice)
    UI->>API: POST /api/ai/symptoms
    API->>Cache: Check cache (MD5 hash of input)
    
    alt Cache Hit (70% of requests)
        Cache-->>API: Cached SymptomAnalysis
    else Cache Miss
        API->>AI: Gemini 2.0 Flash (primary)
        alt Quota Exceeded
            API->>AI: Gemini 1.5 Flash (fallback)
            alt Also Exceeded
                API->>AI: Groq Llama 3.3 70B (emergency)
            end
        end
        AI-->>API: SymptomAnalysis (Zod-validated)
        API->>Cache: Cache result (24hr TTL)
    end
    
    API-->>UI: { symptoms, urgency, specializations, redFlags }
    
    P->>UI: Views matched doctors
    UI->>API: GET /api/doctors/search?spec=Cardiologist&lat=...&lng=...
    API->>DB: pg_trgm + PostGIS + pgvector composite query
    DB-->>API: Ranked doctor list with next available slots
    API-->>UI: Doctor matches with scores
    
    P->>UI: Selects doctor + slot
    UI->>API: POST /api/appointments
    API->>DB: Create appointment + mark slot as booked
    API->>N: WhatsApp + Email + Push confirmation
    N-->>P: Booking confirmed ✅
```

### WhatsApp Conversation Flow

```mermaid
stateDiagram-v2
    [*] --> WELCOME: User sends message
    WELCOME --> AWAITING_CHOICE: Send interactive buttons
    AWAITING_CHOICE --> AWAITING_SYMPTOMS: "Describe Symptoms" selected
    AWAITING_CHOICE --> SPECIALIST_LIST: "Choose Specialist" selected
    AWAITING_CHOICE --> EMERGENCY: "Emergency" selected
    
    AWAITING_SYMPTOMS --> AI_ANALYSIS: Symptoms received
    AI_ANALYSIS --> DOCTOR_LIST: AI analysis complete
    SPECIALIST_LIST --> DOCTOR_LIST: Specialist selected
    
    DOCTOR_LIST --> SLOT_SELECTION: Doctor selected
    SLOT_SELECTION --> BOOKING_CONFIRM: Slot selected
    BOOKING_CONFIRM --> [*]: Appointment created
    
    EMERGENCY --> [*]: Emergency CTA (call 112)
```

---

## Technology Stack

### Complete Stack Reference

| Layer | Technology | Version | Purpose |
|-------|-----------|---------|---------|
| **Framework** | Next.js | 16 | App Router, Server Components, API Routes |
| **Runtime** | Bun | Latest | Fast JS/TS runtime |
| **Language** | TypeScript | 5.x | Type safety |
| **Database** | Supabase PostgreSQL | 15+ | Core data (dev: SQLite via Prisma) |
| **ORM** | Prisma | 6.x | Type-safe queries, migrations |
| **Auth** | Supabase Auth | Latest | Phone OTP, OAuth, RLS |
| **State** | Zustand | 5.x | Client-side state management |
| **Data Fetching** | TanStack React Query | 5.x | Server state, caching, mutations |
| **Styling** | Tailwind CSS | 4.x | Utility-first CSS |
| **UI Components** | shadcn/ui | Latest | Radix-based accessible components |
| **Forms** | React Hook Form + Zod | Latest | Performant forms with validation |
| **Animation** | Framer Motion | 12.x | Page transitions, micro-interactions |
| **AI SDK** | Vercel AI SDK | 4.x | Unified LLM interface |
| **Charts** | Recharts | 2.x | Dashboard analytics |
| **Icons** | Lucide React | Latest | Consistent iconography |
| **Drag & Drop** | @dnd-kit | Latest | Slot management UI |

---

## Infrastructure Topology

### Development Environment

```
Local Machine
├── Bun runtime
├── Next.js dev server (:3000)
├── SQLite database (prisma/db/dev.db)
└── Hot module replacement
```

### Production Environment

```
Vercel (Hobby Plan)
├── Next.js SSR + Static
├── API Routes (Serverless Functions)
├── Edge Middleware
└── Vercel Analytics

Supabase (Free Tier)
├── PostgreSQL 15 (500MB)
│   ├── PostGIS extension
│   ├── pgvector extension
│   ├── pg_trgm extension
│   └── RLS policies
├── Auth (50K MAU)
├── Storage (1GB)
├── Realtime (200 connections)
└── Edge Functions (500K invocations/mo)

Upstash (Free Tier)
└── Redis (10K cmds/day, 256MB)

External APIs
├── Google Gemini (free tier)
├── Groq (free tier)
├── Meta WhatsApp API
├── Daily.co (2K mins/mo)
├── Razorpay (test mode)
├── Resend (100 emails/day)
└── Firebase FCM (unlimited)
```

---

## Security Architecture

### Authentication Flow

```mermaid
sequenceDiagram
    participant U as User
    participant C as Client
    participant M as Middleware
    participant A as Supabase Auth
    participant DB as PostgreSQL

    U->>C: Enter phone number
    C->>A: signInWithOtp({ phone })
    A-->>U: SMS OTP
    U->>C: Enter OTP
    C->>A: verifyOtp({ phone, token })
    A-->>C: JWT + Refresh Token
    C->>M: Request with JWT
    M->>A: Verify JWT
    A-->>M: User + Role
    M->>DB: Query with RLS (user context)
    DB-->>M: Filtered data (role-based)
    M-->>C: Response
```

### Role-Based Access Control

| Role | Permissions |
|------|------------|
| `PATIENT` | Read own data, create appointments, write reviews |
| `DOCTOR` | Read own profile + appointments, manage slots, view patient info for own appointments |
| `HOSPITAL` | Manage affiliated doctors, view hospital analytics |
| `ADMIN` | Full read/write access, verification queue |
| `AUDITOR` | Read-only access to all financial data |
| `SUPER_ADMIN` | System-wide unrestricted access |

### Security Layers

1. **Transport**: HTTPS everywhere (Vercel enforced)
2. **Authentication**: Supabase Auth (JWT, secure cookies)
3. **Authorization**: Row-Level Security (RLS) policies on every table
4. **Input Validation**: Zod schemas on all API inputs
5. **Rate Limiting**: Upstash sliding window per user/route
6. **SQL Injection**: Prisma parameterized queries (no raw SQL interpolation)
7. **XSS Prevention**: DOMPurify for user-generated HTML
8. **CORS**: Strict origin configuration
9. **CSP**: Content Security Policy headers
10. **Audit Trail**: Immutable `audit_logs` table for financial events

---

## Scaling Strategy

### Phase 1: Free Tier (0 → 5K users)

All services within free tier limits. No cost.

### Phase 2: Growth (5K → 50K users)

| Service | Upgrade | Monthly Cost |
|---------|---------|-------------|
| Supabase | Pro Plan | $25 |
| Vercel | Pro Plan | $20 |
| Upstash | Pay-as-you-go | ~$10 |
| Daily.co | Starter | $15 |
| **Total** | | **~$70/mo** |

### Phase 3: Scale (50K+ users)

- Migrate to dedicated PostgreSQL (Neon / Railway)
- Add read replicas for search queries
- Implement CDN caching for static doctor profiles
- Consider Kubernetes for edge function compute
- Upgrade to Typesense Cloud for search at scale

### Exit Strategy

Every service has a migration path:

| Service | Fallback |
|---------|----------|
| Supabase DB | `pg_dump` → Neon / Railway |
| Supabase Auth | Clerk / Auth.js (JWT-compatible) |
| Vercel | Cloudflare Pages (unlimited bandwidth) |
| Upstash Redis | Self-hosted Redis / Dragonfly |
| Daily.co | Jitsi Meet (self-hosted, unlimited) |
