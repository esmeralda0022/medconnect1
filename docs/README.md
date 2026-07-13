# MedConnect — AI-Powered Healthcare Platform

> Connect patients with the right doctor at the right time — powered by Google Gemini AI, real-time video consultations, and a unified Health Vault.

[![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Neon](https://img.shields.io/badge/Database-Neon_PostgreSQL-00E699?logo=postgresql)](https://neon.tech/)
[![100ms](https://img.shields.io/badge/Video-100ms.live-FF0000)](https://www.100ms.live/)
[![Razorpay](https://img.shields.io/badge/Payments-Razorpay-02042B)](https://razorpay.com/)

---

## 🚀 Quick Start

```bash
# 1. Clone the repository
git clone https://github.com/ghoshsurya/MedConnect.git
cd MedConnect

# 2. Install dependencies
npm install --legacy-peer-deps

# 3. Configure environment
cp .env.example .env
# Edit .env with your API keys (see Configuration below)

# 4. Set up the database
npx prisma generate
npx prisma db push

# 5. Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — you should see the MedConnect landing page.

---

## ✨ Features

### For Patients
- 🩺 **AI Symptom Analysis** — Describe symptoms in natural language; Gemini AI routes you to the right specialist
- 🔍 **Smart Doctor Search** — Search by name, specialization, or city with real-time filtering
- 📅 **Slot-Based Booking** — See live slot availability and book instantly
- 💳 **Razorpay Payments** — Secure online payment with HMAC signature verification
- 🎥 **Video Consultation** — Real-time WebRTC video via 100ms.live SDK
- 🗄️ **Health Vault** — Upload and manage prescriptions, lab reports, and medical documents locally
- 💬 **AI Chat Assistant** — Floating Gemini-powered health chat available across all pages

### For Doctors
- 📊 **Dashboard** — View upcoming appointments, manage slots, track patient history
- 🗓️ **Roaster Management** — Create, view, and manage recurring appointment slots
- 📝 **EncounterForm (Clinical Notes)** — Structured SOAP-format clinical note creation during consultations
- 🎥 **Video Room Host** — Join as host with full meeting controls

### For Hospital Administrators
- 🏥 **Hospital Dashboard** — Oversee all affiliated doctors and platform-wide appointment analytics
- ✅ **Doctor Onboarding** — Register and verify doctors under the hospital umbrella
- 📊 **Analytics** — Appointment trends, department load, revenue tracking

---

## 🏗️ Architecture Overview

```
Next.js 15 App Router (Vercel)
       │
       ├── Server Components (RSC) — default for all pages
       ├── Client Components — "use client" only when interactivity needed
       │
       ├── API Routes (/api/*)
       │    ├── /api/auth/[...nextauth]  → NextAuth.js (JWT sessions)
       │    ├── /api/ai/symptoms         → Gemini AI symptom analysis
       │    ├── /api/ai/chat             → Gemini AI floating chat
       │    ├── /api/doctors             → Doctor search + embedding match
       │    ├── /api/appointments/*      → Booking lifecycle
       │    ├── /api/payments/*          → Razorpay order + verification
       │    ├── /api/hms/token           → 100ms.live room token
       │    ├── /api/records/*           → Medical records + Health Vault
       │    └── /api/hospital/*          → Hospital admin operations
       │
       ├── Prisma ORM → Neon PostgreSQL (cloud-native serverless)
       │
       ├── AI Engine
       │    └── Google Gemini 1.5-Flash (symptoms, chat, embeddings)
       │
       └── External Services
            ├── Neon (serverless PostgreSQL + pgvector)
            ├── 100ms.live (WebRTC video rooms)
            ├── Razorpay (payment gateway)
            └── NextAuth.js (JWT authentication)
```

> See [architecture.md](./architecture.md) for the full system design.

---

## ⚙️ Configuration

Copy `.env.example` to `.env` and fill in these values:

| Variable | Description | Required |
|----------|-------------|----------|
| `DATABASE_URL` | Neon PostgreSQL connection string (pooled) | ✅ |
| `DIRECT_URL` | Neon direct connection (for migrations) | ✅ |
| `NEXTAUTH_SECRET` | Random secret for JWT signing | ✅ |
| `NEXTAUTH_URL` | Base URL (`http://localhost:3000` for dev) | ✅ |
| `GOOGLE_AI_API_KEY` | Google Gemini API key | ✅ |
| `RAZORPAY_KEY_ID` | Razorpay key ID | ✅ for payments |
| `RAZORPAY_KEY_SECRET` | Razorpay secret for HMAC verification | ✅ for payments |
| `HMS_ACCESS_KEY` | 100ms.live access key | ✅ for video |
| `HMS_SECRET` | 100ms.live secret for JWT signing | ✅ for video |
| `HMS_TEMPLATE_ID` | 100ms.live room template ID | ✅ for video |

> **Tip:** Only `DATABASE_URL`, `DIRECT_URL`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL`, and `GOOGLE_AI_API_KEY` are needed for local development without payments or video.

---

## 📂 Project Structure

```
medconnect/
├── docs/                           # 📖 Documentation (you are here)
│   ├── README.md                   # This file
│   ├── architecture.md             # System architecture & data flow
│   ├── database.md                 # Prisma schema & ER diagram
│   ├── api-reference.md            # All API endpoints with examples
│   ├── ai-engine.md                # Gemini AI integration guide
│   ├── deployment.md               # Deploy guide (Vercel + Neon)
│   ├── contributing.md             # How to contribute
│   └── sprints.md                  # Feature delivery history
├── prisma/
│   └── schema.prisma               # Neon PostgreSQL schema (Prisma)
├── src/
│   ├── app/                        # Next.js 15 App Router
│   │   ├── api/                    # API route handlers (18 route groups)
│   │   ├── auth/                   # Login / register pages
│   │   ├── consultation/           # Video meeting room
│   │   ├── dashboard/
│   │   │   ├── patient/            # Patient dashboard + Health Vault
│   │   │   ├── doctor/             # Doctor dashboard + Roaster
│   │   │   └── hospital/           # Hospital admin dashboard
│   │   ├── doctors/                # Doctor directory & search
│   │   └── layout.tsx              # Root layout with AI chat
│   ├── components/
│   │   ├── ai/                     # AIChatButton, FloatingChat
│   │   ├── booking/                # BookingModal, SlotPicker
│   │   ├── chat/                   # AI chat components
│   │   ├── consultation/           # VideoRoom, EncounterForm
│   │   ├── dashboard/              # Role dashboards
│   │   ├── doctor/                 # Doctor cards, profiles
│   │   └── health-vault/           # DocumentUploadModal
│   └── lib/
│       ├── prisma.ts               # Prisma client singleton (Neon adapter)
│       ├── auth.ts                 # NextAuth.js configuration
│       ├── embeddings.ts           # Gemini embedding generation
│       └── types.ts                # TypeScript interfaces
├── e2e/                            # Playwright E2E tests
├── __tests__/                      # Vitest unit tests
├── public/
│   └── uploads/                    # Health Vault local file storage
└── package.json
```

---

## 📖 Documentation Index

| Document | Purpose |
|----------|---------|
| [Architecture](./architecture.md) | System design, component diagram, data flow |
| [Database Schema](./database.md) | Prisma schema, ER diagram, all models |
| [API Reference](./api-reference.md) | All 18 route groups with request/response examples |
| [AI Engine](./ai-engine.md) | Gemini integration, embeddings, chat assistant |
| [Deployment Guide](./deployment.md) | Vercel + Neon deployment step-by-step |
| [Contributing](./contributing.md) | Dev setup, coding standards, PR process |
| [Sprint History](./sprints.md) | Feature completion timeline |

---

## 🛠️ Scripts

```bash
npm run dev              # Start development server (port 3000)
npm run build            # Production build
npm run start            # Start production server
npm run lint             # ESLint check
npm run type-check       # TypeScript type check (tsc --noEmit)
npm run db:generate      # Generate Prisma client
npm run db:push          # Push schema changes to Neon
npm run db:seed          # Seed sample data
npm run db:studio        # Open Prisma Studio
npm run db:reset         # Reset database (destructive!)
npx playwright test      # Run E2E tests
npx vitest               # Run unit tests
```

---

## 🤝 Contributing

We welcome contributions! See [contributing.md](./contributing.md) for:
- Development setup
- Coding standards (no purple/violet colors, `<Link>` for navigation)
- PR process
- Testing requirements

---

## 📄 License

Built with ❤️ for accessible healthcare.

Suryakanta Ghosh — MCA Project, Durgapur Institute of Advanced Technology & Management
