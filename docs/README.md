# MedConnect — AI-Powered Doctor Discovery & Booking Platform

> Find the right doctor, at the right time, with the right diagnosis — powered by AI, at zero cost.

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E?logo=supabase)](https://supabase.com/)
[![License](https://img.shields.io/badge/License-AGPL--3.0-blue)](LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

---

## 🚀 Quick Start

```bash
# 1. Clone the repository
git clone https://github.com/your-org/medconnect.git
cd medconnect

# 2. Install dependencies
bun install

# 3. Configure environment
cp .env.example .env
# Edit .env with your API keys (see Configuration below)

# 4. Set up the database
bun run db:generate
bun run db:push

# 5. Seed sample data (optional)
curl -X POST http://localhost:3000/api/seed

# 6. Start development server
bun run dev
```

Open [http://localhost:3000](http://localhost:3000) — you should see the MedConnect landing page.

---

## ✨ Features

### For Patients
- 🩺 **AI Symptom Analysis** — Describe symptoms in text or voice, get matched to the right specialist
- 🔍 **Smart Doctor Search** — Search by name, specialization, symptoms with fuzzy matching
- 📅 **Real-time Booking** — See live slot availability & book instantly
- 🎥 **Video Consultation** — Consult remotely via Daily.co / Jitsi
- 💬 **WhatsApp Booking** — Full conversational booking flow via WhatsApp
- ⭐ **Reviews & Ratings** — Post-appointment reviews with AI sentiment analysis
- 🗣️ **Voice Input** — Browser-native Web Speech API (multilingual)

### For Doctors
- 📊 **Dashboard** — View appointments, manage slots, track earnings
- 🗓️ **Slot Management** — Recurring slots, buffer times, blocked ranges
- 💊 **Prescriptions** — Structured prescription forms → PDF
- 📈 **Analytics** — Patient flow, ratings, revenue tracking

### For Hospitals
- 🏥 **Multi-Doctor Management** — Onboard and manage doctors
- 📊 **Hospital Analytics** — Department load, appointment trends
- ⭐ **Reputation Management** — Monitor and respond to reviews

### For Admins
- 🛡️ **Verification Queue** — Approve/reject doctor & hospital registrations
- 📊 **Platform Analytics** — Users, revenue, appointments, trends
- 🔒 **Audit Trail** — Immutable log of all financial transactions

---

## 🏗️ Architecture Overview

```
Next.js 15 PWA (Vercel)
       │
       ├── API Routes (/api/*)
       │    ├── /api/ai/symptoms     → AI symptom analysis (multi-model cascade)
       │    ├── /api/doctors/*       → Doctor CRUD + search
       │    ├── /api/appointments/*  → Booking lifecycle
       │    ├── /api/slots/*         → Slot management
       │    ├── /api/reviews/*       → Review system
       │    └── /api/auth/*          → Authentication
       │
       ├── Prisma ORM → SQLite (dev) / Supabase PostgreSQL (prod)
       │
       ├── AI Engine
       │    ├── Gemini 2.0 Flash (primary)
       │    ├── Gemini 1.5 Flash (fallback)
       │    └── Groq Llama 3.3 70B (emergency)
       │
       └── External Services
            ├── Supabase (Auth, Storage, Realtime, Edge Functions)
            ├── Upstash Redis (caching)
            ├── Daily.co / Jitsi (video)
            ├── Meta WhatsApp API (messaging)
            ├── Razorpay (payments)
            └── Firebase FCM (push notifications)
```

> See [architecture.md](./architecture.md) for the full system design.

---

## ⚙️ Configuration

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `DATABASE_URL` | Database connection string | ✅ | `file:./dev.db` |
| `GOOGLE_AI_API_KEY` | Google Gemini API key | ✅ | — |
| `GROQ_API_KEY` | Groq fallback API key | ❌ | — |
| `SUPABASE_URL` | Supabase project URL | ✅ (prod) | — |
| `SUPABASE_ANON_KEY` | Supabase anonymous key | ✅ (prod) | — |
| `SUPABASE_SERVICE_KEY` | Supabase service role key | ✅ (prod) | — |
| `UPSTASH_REDIS_URL` | Upstash Redis REST URL | ❌ | — |
| `UPSTASH_REDIS_TOKEN` | Upstash Redis token | ❌ | — |
| `RAZORPAY_KEY_ID` | Razorpay key (test mode) | ❌ | — |
| `RAZORPAY_KEY_SECRET` | Razorpay secret | ❌ | — |
| `WA_PHONE_ID` | WhatsApp Business phone ID | ❌ | — |
| `WA_ACCESS_TOKEN` | WhatsApp API access token | ❌ | — |
| `DAILY_API_KEY` | Daily.co API key | ❌ | — |
| `RESEND_API_KEY` | Resend email API key | ❌ | — |
| `SENTRY_DSN` | Sentry error tracking DSN | ❌ | — |
| `POSTHOG_KEY` | PostHog analytics key | ❌ | — |

> **Tip:** Only `DATABASE_URL` and `GOOGLE_AI_API_KEY` are needed for local development. All other services gracefully degrade when unconfigured.

---

## 📂 Project Structure

```
medconnect/
├── docs/                      # 📖 Documentation (you are here)
│   ├── README.md              # This file
│   ├── architecture.md        # System architecture & diagrams
│   ├── database.md            # Schema, RLS policies, migrations
│   ├── api-reference.md       # API endpoint documentation
│   ├── ai-engine.md           # AI cascade, embeddings, prompts
│   ├── deployment.md          # Deploy guide & cost projections
│   ├── contributing.md        # How to contribute
│   └── adrs/                  # Architecture Decision Records
│       ├── 001-supabase-auth.md
│       ├── 002-multi-model-cascade.md
│       └── 003-cal-com-fork.md
├── prisma/
│   └── schema.prisma          # Database schema
├── src/
│   ├── app/                   # Next.js App Router pages & routes
│   │   ├── api/               # API route handlers
│   │   ├── layout.tsx         # Root layout
│   │   └── page.tsx           # Landing page
│   ├── components/            # React components
│   │   ├── ui/                # shadcn/ui primitives
│   │   ├── landing-page.tsx   # Hero + symptom search
│   │   ├── doctor-components.tsx
│   │   ├── booking-flow.tsx
│   │   ├── symptom-analyzer.tsx
│   │   └── *-dashboard.tsx    # Role-based dashboards
│   ├── hooks/                 # Custom React hooks
│   └── lib/                   # Shared utilities
│       ├── db.ts              # Prisma client singleton
│       ├── types.ts           # TypeScript interfaces
│       ├── store.ts           # Zustand state management
│       └── utils.ts           # Helper functions
├── public/                    # Static assets
├── plan.md                    # Master project plan (raw)
└── package.json               # Dependencies & scripts
```

---

## 📖 Documentation Index

| Document | Purpose |
|----------|---------|
| [Architecture](./architecture.md) | System design, data flow diagrams, infrastructure |
| [Database Schema](./database.md) | Tables, relationships, RLS policies, migration guide |
| [API Reference](./api-reference.md) | All endpoints with examples |
| [AI Engine](./ai-engine.md) | Multi-model cascade, embeddings, caching strategy |
| [Deployment Guide](./deployment.md) | Zero-cost deployment to Vercel + Supabase |
| [Contributing](./contributing.md) | Dev setup, coding standards, PR process |
| [ADR: Supabase Auth](./adrs/001-supabase-auth.md) | Why Supabase Auth over NextAuth.js |
| [ADR: Multi-Model Cascade](./adrs/002-multi-model-cascade.md) | AI fallback strategy rationale |
| [ADR: Cal.com Fork](./adrs/003-cal-com-fork.md) | Why we forked Cal.com |

---

## 🛠️ Scripts

```bash
bun run dev          # Start development server (port 3000)
bun run build        # Production build
bun run start        # Start production server
bun run lint         # ESLint check
bun run db:generate  # Generate Prisma client
bun run db:push      # Push schema changes to DB
bun run db:migrate   # Run Prisma migrations
bun run db:reset     # Reset database
```

---

## 🤝 Contributing

We welcome contributions! See [contributing.md](./contributing.md) for:
- Development setup
- Coding standards
- PR process
- Code review checklist

---

## 📄 License

This project is licensed under [AGPL-3.0](../LICENSE) — see the LICENSE file for details.

Built with ❤️ for accessible healthcare in India.
