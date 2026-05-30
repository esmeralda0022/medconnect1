# Sprint Implementation Guide — MedConnect

> 12-week zero-cost launch plan broken into actionable sprints with clear deliverables.

---

## Sprint Overview

| Sprint | Weeks | Focus | Cost |
|--------|-------|-------|------|
| [Sprint 1](#sprint-1-foundation) | 1–2 | Foundation & Auth | $0 |
| [Sprint 2](#sprint-2-core-booking) | 3–4 | Doctor Profiles & Booking | $0 |
| [Sprint 3](#sprint-3-ai-integration) | 5–6 | AI Symptom Analysis | $0 |
| [Sprint 4](#sprint-4-multi-channel) | 7–8 | WhatsApp & Hospital | $0 |
| [Sprint 5](#sprint-5-advanced-features) | 9–10 | Video & Prescriptions | $0 |
| [Sprint 6](#sprint-6-polish--launch) | 11–12 | Monitoring & Launch | $0 |

---

## Sprint 1: Foundation

**Goal:** Project setup, authentication, and landing page.

### Tasks

- [ ] Create Supabase project (enable PostGIS, pgvector)
- [ ] Get API keys: Gemini, Groq, Resend, Upstash
- [ ] Prisma schema: User, DoctorProfile, HospitalProfile, PatientProfile, DoctorSlot, Appointment, Review
- [ ] Supabase RLS policies for all tables
- [ ] Role-based access: PATIENT, DOCTOR, HOSPITAL, ADMIN, AUDITOR
- [ ] Supabase Auth: Phone OTP + Google OAuth
- [ ] Auth middleware in Next.js
- [ ] Deploy to Vercel Hobby
- [ ] CI/CD: GitHub Actions (lint + type-check + Prisma validate)
- [ ] Landing page with symptom search bar
- [ ] Voice input button (Web Speech API)
- [ ] Quick symptom chips
- [ ] Role-based registration CTAs

### Deliverables
- ✅ App deployed at `https://medconnect.vercel.app`
- ✅ User can register/login via phone OTP
- ✅ Landing page with symptom search

### Key Decisions
- Supabase Auth over NextAuth → [ADR-001](./adrs/001-supabase-auth.md)
- Keep Prisma alongside Supabase for type-safe queries
- Server Components by default

---

## Sprint 2: Core Booking

**Goal:** Doctor profiles, search, slot management, and booking flow.

### Tasks

- [ ] Doctor profile CRUD (create, read, update)
- [ ] Doctor registration multi-step form (shadcn/ui + react-hook-form)
- [ ] Medical registration number verification (manual for MVP)
- [ ] Slot management system (recurring, buffer times, blocked ranges)
- [ ] PostgreSQL full-text search + pg_trgm
- [ ] PostGIS proximity search
- [ ] Appointment booking flow (select doctor → pick slot → confirm)
- [ ] Supabase Storage for document uploads
- [ ] Resend email confirmations
- [ ] Supabase Realtime for live slot updates

### Deliverables
- ✅ Doctor search with fuzzy matching
- ✅ Real-time slot availability
- ✅ End-to-end booking flow
- ✅ Email confirmations

### Search Implementation

```sql
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE INDEX idx_doctor_search ON doctor_profiles
  USING GIN ((name || ' ' || specializations || ' ' || symptoms) gin_trgm_ops);
```

---

## Sprint 3: AI Integration

**Goal:** Multi-model AI cascade, embeddings, and voice input.

### Tasks

- [ ] AI symptom analyzer with multi-model cascade
- [ ] Redis caching layer (24hr TTL)
- [ ] Structured output with Zod schemas
- [ ] pgvector doctor embedding storage
- [ ] Embedding generation (Gemini text-embedding-004)
- [ ] Doctor ranking algorithm (composite score)
- [ ] Web Speech API for voice input
- [ ] Conversational symptom collection (multi-turn)
- [ ] Red flag detection (emergency → immediate CTA)

### Deliverables
- ✅ AI analyzes symptoms and returns specialization + urgency
- ✅ Voice input works in Hindi + English
- ✅ Doctors ranked by composite score
- ✅ Emergency symptoms trigger immediate action

### Key Decision
- Multi-Model Cascade → [ADR-002](./adrs/002-multi-model-cascade.md)

---

## Sprint 4: Multi-Channel

**Goal:** WhatsApp booking and hospital management.

### Tasks

- [ ] Meta Cloud API WhatsApp webhook (Supabase Edge Function)
- [ ] WhatsApp flow: welcome → symptoms → AI → doctor list → book
- [ ] Interactive buttons & list messages
- [ ] Conversation state management
- [ ] Hospital registration & dashboard
- [ ] Hospital admin: manage doctors, view analytics
- [ ] Admin approval workflow (verification queue)
- [ ] PWA setup: manifest.json, service worker, offline support

### Deliverables
- ✅ Full WhatsApp booking flow
- ✅ Hospital admin dashboard
- ✅ PWA installable on mobile

---

## Sprint 5: Advanced Features

**Goal:** Video consultations, prescriptions, and notifications.

### Tasks

- [ ] Daily.co video consultation (2K mins/month)
- [ ] Graceful degradation to Jitsi at 80% capacity
- [ ] Prescription module (structured form → PDF)
- [ ] Firebase FCM push notifications
- [ ] Appointment reminders (1h + 24h before)
- [ ] Auditor dashboard (read-only)
- [ ] Review system with sentiment analysis
- [ ] Follow-up reminder system

### Deliverables
- ✅ Video consultations working
- ✅ Push notification reminders
- ✅ Post-appointment reviews
- ✅ Auditor can view financial data

---

## Sprint 6: Polish & Launch

**Goal:** Monitoring, security hardening, performance, and public launch.

### Tasks

- [ ] Sentry error tracking
- [ ] PostHog analytics
- [ ] UptimeRobot monitoring
- [ ] Axiom logging
- [ ] Security audit:
  - [ ] RLS policies on ALL tables
  - [ ] Input sanitization (DOMPurify)
  - [ ] Rate limiting on all API routes
  - [ ] CORS + CSP headers
- [ ] Performance optimization:
  - [ ] Image optimization (next/image)
  - [ ] Code splitting
  - [ ] Core Web Vitals < LCP 2.5s, FID 100ms, CLS 0.1
- [ ] Beta launch: 10 doctors
- [ ] Feedback collection
- [ ] Bug fixes from beta
- [ ] **PUBLIC LAUNCH** 🚀

### Launch Channels
- Product Hunt
- Launch YC
- Twitter/X thread
- Local doctor communities (WhatsApp groups)

### Deliverables
- ✅ All monitoring active
- ✅ Security audit passed
- ✅ Core Web Vitals green
- ✅ Public launch complete
