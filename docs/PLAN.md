# MedConnect — Project Plan

## Project Summary

MedConnect is an AI-powered healthcare platform built as a **MCA Minor Project** at Durgapur Institute of Advanced Technology & Management (DIATM), West Bengal.

**Author:** Suryakanta Ghosh (Roll No: 15571024020)
**Guide:** Debolina Bhattacharya
**Affiliation:** MAKAUT (Maulana Abul Kalam Azad University of Technology)

---

## 🛠️ Technology Stack (Final)

| Layer | Technology |
|-------|-----------|
| **Framework** | Next.js 15.2.4 (App Router) |
| **Language** | TypeScript 5 |
| **Database** | Neon PostgreSQL (serverless) |
| **ORM** | Prisma 6 + @prisma/adapter-neon |
| **Auth** | NextAuth.js v5 (JWT + credentials) |
| **AI** | Google Gemini 1.5-Flash + text-embedding-004 |
| **Video** | 100ms.live WebRTC |
| **Payments** | Razorpay (HMAC verified) |
| **Styling** | Tailwind CSS 4 |
| **Testing** | Vitest (unit) + Playwright (E2E) |
| **Deployment** | Vercel |

---

## 📋 Feature Completion Status

### Phase 1: Foundation ✅
- [x] Next.js 15 + TypeScript + Prisma setup
- [x] Neon PostgreSQL schema (12 models)
- [x] NextAuth.js authentication (JWT, credentials)
- [x] Role-based routing (PATIENT, DOCTOR, HOSPITAL)
- [x] Vercel deployment

### Phase 2: Core Booking ✅
- [x] Doctor Directory with search + filters
- [x] Slot management system
- [x] Appointment booking flow
- [x] Hospital admin dashboard

### Phase 3: AI Integration ✅
- [x] Gemini symptom analysis (`/api/ai/symptoms`)
- [x] Floating AI chat assistant (`/api/ai/chat`)
- [x] Doctor embeddings (text-embedding-004)
- [x] Semantic doctor search (pgvector)

### Phase 4: Payments & Video ✅
- [x] Razorpay payment integration + HMAC verification
- [x] 100ms.live WebRTC video rooms
- [x] Doctor (host) + Patient (guest) roles
- [x] Video consultation meeting page

### Phase 5: Health Vault & Notes ✅
- [x] HealthDocument model + upload API
- [x] Patient Health Vault UI (`/dashboard/patient/vault`)
- [x] EncounterForm — SOAP clinical notes
- [x] MedicalRecord model + API

### Phase 6: Documentation & Report ✅
- [x] 15 Mermaid architecture diagrams
- [x] Full `docs/` documentation suite
- [x] Academic project report (`medconnect new.docx`, 7.25 MB)
- [x] E2E test specs (Playwright)
- [x] Unit test suite (Vitest)

---

## 🚀 Running the Project

```bash
npm install --legacy-peer-deps
cp .env.example .env   # Fill in credentials
npx prisma generate
npx prisma db push
npm run dev
```

---

## 📁 Key Files

| File | Purpose |
|------|---------|
| `prisma/schema.prisma` | Complete database schema |
| `src/lib/auth.ts` | NextAuth.js configuration |
| `src/lib/prisma.ts` | Neon-adapted Prisma client |
| `src/lib/embeddings.ts` | Gemini embedding utility |
| `src/app/api/ai/` | AI route handlers |
| `src/app/api/payments/` | Razorpay order + verification |
| `src/app/api/hms/` | 100ms.live token generation |
| `src/app/api/records/` | Medical records + Health Vault |
| `public/uploads/` | Health Vault file storage |
| `docs/` | Full documentation suite |
| `e2e/` | Playwright E2E tests |
| `__tests__/` | Vitest unit tests |
