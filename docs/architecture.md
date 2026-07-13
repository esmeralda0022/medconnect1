# Architecture — MedConnect

> System architecture, data flow, infrastructure decisions, and scaling strategy.

---

## Table of Contents

- [High-Level Architecture](#high-level-architecture)
- [System Layers](#system-layers)
- [Data Flow Diagrams](#data-flow-diagrams)
- [Technology Stack](#technology-stack)
- [Security Architecture](#security-architecture)
- [Infrastructure Topology](#infrastructure-topology)

---

## High-Level Architecture

```mermaid
graph TB
    subgraph "Client (Browser)"
        WEB["🌐 Next.js 15 App<br/>(Vercel)"]
        VIDEO["🎥 100ms.live SDK<br/>(WebRTC)"]
    end

    subgraph "Next.js API Layer"
        AUTH["🔐 NextAuth.js<br/>JWT Sessions"]
        ROUTES["📡 Route Handlers<br/>/api/*"]
        MW["🛡️ Middleware<br/>Role-based guards"]
    end

    subgraph "Core Services"
        AI["🤖 Google Gemini<br/>1.5-Flash"]
        EMBED["🧮 Embeddings<br/>(gemini-embedding-004)"]
        PAY["💳 Razorpay<br/>HMAC Verification"]
        HMS["📹 100ms.live<br/>Room Tokens"]
    end

    subgraph "Database Layer"
        NEON["🐘 Neon PostgreSQL<br/>(Serverless)"]
        PRISMA["🔷 Prisma ORM<br/>(Type-safe)"]
        PGVEC["🔢 pgvector<br/>(Embeddings)"]
    end

    subgraph "Storage"
        LOCAL["📁 public/uploads<br/>(Health Vault)"]
    end

    WEB --> AUTH
    WEB --> ROUTES
    AUTH --> MW
    MW --> ROUTES

    ROUTES --> AI
    ROUTES --> EMBED
    ROUTES --> PAY
    ROUTES --> HMS
    ROUTES --> PRISMA

    PRISMA --> NEON
    NEON --> PGVEC

    VIDEO --> HMS

    ROUTES --> LOCAL
```

---

## System Layers

### Layer 1: Frontend — Next.js 15 App Router

All pages are **Server Components** by default. Interactive elements use `"use client"` components.

| Page Group | Path | Role |
|------------|------|------|
| Landing / Auth | `/`, `/auth/*` | Public |
| Patient Dashboard | `/dashboard/patient/*` | PATIENT |
| Doctor Dashboard | `/dashboard/doctor/*` | DOCTOR |
| Hospital Dashboard | `/dashboard/hospital/*` | HOSPITAL |
| Doctor Directory | `/doctors/*` | Public |
| Video Consultation | `/consultation/meeting/[id]` | Authenticated |

**Key Client Components:**
- `BookingModal` — Slot selection + Razorpay checkout
- `AIChatButton` / `FloatingChat` — Persistent AI assistant across all pages
- `VideoRoom` — 100ms.live WebRTC room (host/guest roles)
- `DocumentUploadModal` — Health Vault file uploader
- `EncounterForm` — Doctor SOAP clinical notes

### Layer 2: API — Next.js Route Handlers

All API routes live under `src/app/api/`. Authentication is enforced via `getServerSession(authOptions)` from NextAuth.js.

| Route Group | Endpoints | Auth Required |
|-------------|-----------|---------------|
| `/api/auth` | NextAuth.js handlers | No |
| `/api/ai/symptoms` | POST — Gemini symptom analysis | No |
| `/api/ai/chat` | POST — Gemini chat assistant | No |
| `/api/doctors` | GET list, GET by ID | No |
| `/api/booking` | POST — create appointment | PATIENT |
| `/api/appointments/[id]` | GET, PATCH | Authenticated |
| `/api/payments/create-order` | POST — Razorpay order | PATIENT |
| `/api/payments/verify` | POST — HMAC verify | PATIENT |
| `/api/hms/token` | POST — 100ms room token | Authenticated |
| `/api/records/*` | GET/POST medical records | Authenticated |
| `/api/records/documents` | GET/POST Health Vault | PATIENT |
| `/api/hospital/*` | Hospital admin operations | HOSPITAL |
| `/api/slots` | GET/POST doctor slots | Varies |

### Layer 3: Database — Neon PostgreSQL + Prisma

**Neon** provides serverless PostgreSQL with HTTP connections (via `@neondatabase/serverless` + `@prisma/adapter-neon`). This enables edge-compatible database access from Vercel serverless functions.

The Prisma schema defines 12 models — see [database.md](./database.md) for full schema.

### Layer 4: AI Engine — Google Gemini

Single AI provider: **Google Gemini 1.5-Flash** via `@ai-sdk/google`.

| Use Case | Model | Endpoint |
|----------|-------|----------|
| Symptom Analysis | `gemini-1.5-flash` | `/api/ai/symptoms` |
| Chat Assistant | `gemini-1.5-flash` | `/api/ai/chat` |
| Doctor Embeddings | `text-embedding-004` | Background / on-demand |

---

## Data Flow Diagrams

### Patient Booking Flow

```mermaid
sequenceDiagram
    participant P as Patient
    participant UI as Web App
    participant API as API Routes
    participant Gemini as Gemini AI
    participant DB as Neon PostgreSQL
    participant RZP as Razorpay
    participant HMS as 100ms.live

    P->>UI: Describe symptoms
    UI->>API: POST /api/ai/symptoms
    API->>Gemini: Analyze symptoms
    Gemini-->>API: { urgency, specializations }
    API-->>UI: Symptom analysis result

    P->>UI: Browse doctors
    UI->>API: GET /api/doctors?specialization=...
    API->>DB: Query with pgvector similarity
    DB-->>API: Ranked doctor list
    API-->>UI: Doctors with available slots

    P->>UI: Select doctor + slot
    UI->>API: POST /api/payments/create-order
    API->>RZP: Create Razorpay order
    RZP-->>API: { orderId, amount }
    API-->>UI: Razorpay checkout config

    P->>UI: Complete payment
    UI->>API: POST /api/booking
    API->>API: Verify HMAC signature
    API->>DB: Create Appointment + mark slot booked
    API->>HMS: Create room (for VIDEO type)
    HMS-->>API: { roomId }
    DB-->>API: Appointment created
    API-->>UI: Booking confirmed ✅

    P->>UI: Join video consultation
    UI->>API: POST /api/hms/token
    API->>HMS: Generate guest JWT token
    HMS-->>API: Token
    API-->>UI: Token → join room
```

### Authentication Flow

```mermaid
sequenceDiagram
    participant U as User
    participant C as Client
    participant NA as NextAuth.js
    participant DB as Neon PostgreSQL

    U->>C: Enter email + password
    C->>NA: signIn("credentials", { email, password })
    NA->>DB: Find user by email
    DB-->>NA: User record
    NA->>NA: bcrypt.compare(password, hash)
    NA-->>C: JWT session token (HttpOnly cookie)

    C->>NA: Request with session cookie
    NA->>NA: Verify JWT signature (NEXTAUTH_SECRET)
    NA-->>C: session.user { id, role, name }

    C->>C: Route to role dashboard
    note over C: PATIENT → /dashboard/patient<br/>DOCTOR → /dashboard/doctor<br/>HOSPITAL → /dashboard/hospital
```

### Health Vault Upload Flow

```mermaid
sequenceDiagram
    participant P as Patient
    participant UI as DocumentUploadModal
    participant API as /api/records/documents
    participant FS as public/uploads
    participant DB as Neon PostgreSQL

    P->>UI: Select file (PDF/JPG/PNG)
    UI->>API: POST multipart/form-data
    API->>FS: Write to public/uploads/{userId}/{filename}
    API->>DB: INSERT HealthDocument { userId, fileUrl, type, name }
    DB-->>API: HealthDocument record
    API-->>UI: { success, document }
    UI-->>P: Document appears in timeline
```

---

## Technology Stack

| Layer | Technology | Version | Purpose |
|-------|-----------|---------|---------| 
| **Framework** | Next.js | 15.2.4 | App Router, Server Components, API Routes |
| **Language** | TypeScript | 5.x | Type-safe full-stack |
| **Database** | Neon PostgreSQL | Serverless | Primary data store |
| **ORM** | Prisma | 6.x | Type-safe queries, migrations |
| **DB Adapter** | `@prisma/adapter-neon` | Latest | Edge-compatible Neon driver |
| **Auth** | NextAuth.js | v5 | JWT sessions, role-based access |
| **AI** | Google Gemini 1.5-Flash | `@ai-sdk/google` | Symptoms, chat, embeddings |
| **Video** | 100ms.live | `@100mslive/react-sdk` | WebRTC video consultations |
| **Payments** | Razorpay | `razorpay` | Consultation fee processing |
| **Styling** | Tailwind CSS | 4.x | Utility-first, dark mode |
| **Forms** | React Hook Form + Zod | Latest | Validated forms |
| **Charts** | Recharts | 3.x | Analytics dashboards |
| **Animation** | Framer Motion | 12.x | Micro-interactions |
| **E2E Testing** | Playwright | 1.61+ | Patient/Doctor/Admin workflows |
| **Unit Testing** | Vitest | 4.x | API handlers, utilities |

---

## Security Architecture

### Authentication & Session Management

- **Provider:** NextAuth.js with credentials strategy
- **Session:** JWT stored in HttpOnly cookie (`NEXTAUTH_SECRET` signed)
- **Password:** `bcryptjs` hashing (salt rounds: 12)
- **Role Enforcement:** `getServerSession()` in every protected API route

### Role-Based Access Control

| Role | Dashboard | Permissions |
|------|-----------|------------|
| `PATIENT` | `/dashboard/patient` | Own appointments, health vault, AI chat |
| `DOCTOR` | `/dashboard/doctor` | Slot management, consultations, clinical notes |
| `HOSPITAL` | `/dashboard/hospital` | Doctor management, analytics |
| `ADMIN` | System-wide | Full access, verification |
| `AUDITOR` | Read-only | Financial data |
| `SUPER_ADMIN` | System-wide | Unrestricted |

### Payment Security

1. **Server-side order creation:** Razorpay order created via API (never client-side)
2. **HMAC verification:** `crypto.createHmac('sha256', secret).update(orderId + '|' + paymentId).digest('hex')` must match `razorpay_signature`
3. **Database write only after verification:** Appointment marked CONFIRMED only after signature verified

### Other Security Layers

1. **Transport:** HTTPS enforced by Vercel
2. **Input Validation:** Zod schemas on all API inputs
3. **SQL Injection:** Prisma parameterized queries (no raw SQL interpolation)
4. **File Upload:** Type validation (PDF/image only), size limits in Health Vault
5. **CORS:** Next.js default + strict origin in production

---

## Infrastructure Topology

### Development Environment

```
Local Machine
├── Node.js 18+ runtime
├── Next.js dev server (:3000)
├── Neon PostgreSQL (cloud, same DB as prod)
└── public/uploads/ (local file storage for Health Vault)
```

### Production Environment

```
Vercel (Hobby/Pro)
├── Next.js SSR + Static
├── API Route Handlers (Serverless Functions)
└── Edge Middleware (role-based routing)

Neon (Free/Launch Tier)
├── PostgreSQL 16 (serverless)
├── pgvector extension (doctor embeddings)
├── Connection pooling via Neon serverless driver
└── Direct connection for Prisma migrations

External APIs
├── Google Gemini (gemini-1.5-flash + text-embedding-004)
├── 100ms.live (WebRTC rooms + JWT auth)
└── Razorpay (order creation + HMAC verification)
```

### Scaling Path

| Phase | Users | Action | Monthly Cost |
|-------|-------|--------|-------------|
| Free | 0–1K | All free tiers | $0 |
| Growth | 1K–10K | Neon Launch, Vercel Pro | ~$25/mo |
| Scale | 10K+ | Neon Scale, CDN for uploads, Redis cache | ~$75/mo |
