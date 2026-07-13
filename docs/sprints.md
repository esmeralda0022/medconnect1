# Sprint History — MedConnect

> Feature delivery timeline and implementation notes for the MedConnect platform.

---

## Summary

MedConnect was built as a **MCA Minor Project** at Durgapur Institute of Advanced Technology & Management, developed iteratively over several sprints from initial scaffolding to a production-ready AI healthcare platform.

---

## Sprint 1: Foundation & Authentication ✅

**Goal:** Project scaffolding, authentication, and database schema.

### Delivered

- [x] Next.js 15 App Router project setup with TypeScript
- [x] Tailwind CSS 4 configuration (dark mode, glassmorphism tokens)
- [x] Neon PostgreSQL project + Prisma schema design
- [x] NextAuth.js credentials strategy (email + password, bcrypt)
- [x] Role-based user model: `PATIENT`, `DOCTOR`, `HOSPITAL`, `ADMIN`, `AUDITOR`, `SUPER_ADMIN`
- [x] Auth middleware for route protection (`/dashboard/*`, `/consultation/*`)
- [x] Role-based redirect after login
- [x] Patient, Doctor, Hospital registration flows
- [x] Vercel deployment configured

### Key Decisions

- **NextAuth.js** over Supabase Auth → simpler JWT management, no Supabase dependency
- **Neon PostgreSQL** over SQLite/local → production-grade from day 1, pgvector support
- **npm** over Bun → broader compatibility, stable ecosystem

---

## Sprint 2: Doctor Directory & Booking ✅

**Goal:** Doctor discovery, slot management, and booking flow.

### Delivered

- [x] Doctor profile CRUD with Prisma
- [x] Doctor Directory page (`/doctors`) with search and specialization filters
- [x] Doctor profile page with available slots
- [x] `DoctorSlot` model: date, time, duration, recurring support
- [x] Slot picker component with real-time availability
- [x] `BookingModal` — slot selection + consultation type (IN_PERSON / VIDEO / PHONE)
- [x] Hospital dashboard with affiliated doctor management
- [x] Hospital admin: doctor onboarding, appointment analytics
- [x] `Appointment` model with full booking lifecycle

---

## Sprint 3: AI Integration ✅

**Goal:** Google Gemini AI for symptom analysis and doctor embeddings.

### Delivered

- [x] `POST /api/ai/symptoms` — Gemini 1.5-Flash with Zod-validated structured output
- [x] Symptom Analysis: urgency classification, specialization routing, red flag detection
- [x] `AIChatButton` — floating chat assistant visible across all pages
- [x] `POST /api/ai/chat` — conversational Gemini endpoint with multi-turn history
- [x] Doctor embeddings via `text-embedding-004` (Gemini)
- [x] `src/lib/embeddings.ts` — reusable embedding generation utility
- [x] Semantic doctor search via pgvector cosine similarity

### Bug Fixes

- Fixed `"use client"` violation on `AIChatButton` (event handlers in Server Component)
- Fixed `Cannot read properties of undefined (reading 'trim')` in chat component

---

## Sprint 4: Payments & Video Consultations ✅

**Goal:** End-to-end paid consultation with real-time video.

### Delivered

- [x] `POST /api/payments/create-order` — server-side Razorpay order creation
- [x] Razorpay checkout integration in `BookingModal`
- [x] `POST /api/booking` — HMAC SHA-256 signature verification before appointment creation
- [x] `AuditLog` model for immutable financial event tracking
- [x] `POST /api/hms/token` — 100ms.live JWT room token generation
- [x] `VideoRoom` component — full 100ms.live React SDK integration
- [x] Host (Doctor) and Guest (Patient) role management in video room
- [x] `/consultation/meeting/[id]` — video consultation page

### Bug Fixes

- Fixed Razorpay Mixed Content error (HTTPS logo URL fix)
- Fixed `Cannot read properties of null (reading 'isDoctor')` in MeetingPage with null-safety guard

---

## Sprint 5: Health Vault & Clinical Notes ✅

**Goal:** Patient document management and structured clinical notes.

### Delivered

- [x] `HealthDocument` model in Prisma schema
- [x] `POST /api/records/documents` — multipart file upload to `public/uploads/`
- [x] `GET /api/records/documents` — retrieve all patient documents
- [x] `DocumentUploadModal` — drag-and-drop + type categorization UI
- [x] `/dashboard/patient/vault` — full Health Vault page with document timeline
- [x] Document types: `PRESCRIPTION`, `LAB_REPORT`, `SCAN`, `VACCINATION`, `INSURANCE`, `OTHER`
- [x] `EncounterForm` — SOAP-format clinical notes during video consultation
- [x] `MedicalRecord` model: diagnosis, clinical notes, prescription, follow-up date
- [x] `POST /api/records/create` — save encounter notes linked to appointment
- [x] Patient clinical notes view in dashboard

---

## Sprint 6: Documentation & Diagrams ✅

**Goal:** Complete technical documentation and academic report.

### Delivered

- [x] 15 Mermaid diagrams in `docs/diagrams/`:
  - UML Class Diagram, Application Architecture, DFD Level 0/1/2
  - Sequence Diagram, Authentication Flow, API Flow
  - Database ER Diagram, Component Diagram, State Diagram
  - Deployment Diagram, File Structure, Dependency Diagram
- [x] `docs/` full documentation suite (this directory)
- [x] `medconnect new.docx` — full academic project report (7.25 MB)
  - 12 chapters, 15 academic references, 6 test cases
  - 11 embedded diagrams + 8 real app screenshots
- [x] E2E test plan: `patient-workflow.spec.ts`, `doctor-workflow.spec.ts`
- [x] Unit tests: `__tests__/` with Vitest

---

## Bugs Fixed (Cross-Sprint)

| Bug | Root Cause | Fix |
|-----|-----------|-----|
| Event handler on Server Component | `AIChatButton` was Server Component | Added `"use client"` |
| `trim()` on undefined | Chat input ref uninitialized | Added null check before `.trim()` |
| Razorpay Mixed Content | Logo URL used `http://localhost` | Used public HTTPS URL |
| `isDoctor` null read | Session check before type guard | Added `session?.user` null safety |
| Prisma EPERM on DLL | File locked by dev server | Required server restart |
| `&&` terminal separator | PowerShell uses `;` not `&&` | Updated all commands to use `;` |

---

## Tech Decisions Log

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Package manager | npm | Stable, universal compatibility |
| Authentication | NextAuth.js | JWT + credential provider, no external service |
| Database | Neon PostgreSQL | Serverless, pgvector, generous free tier |
| Video | 100ms.live | Free 10K mins/mo, simple React SDK |
| Payments | Razorpay | Indian market leader, good test mode |
| AI | Google Gemini | Best free tier, structured output support |
| File storage | `public/uploads/` | Simple local storage for development/demo |
| Styling | Tailwind CSS 4 | Dark mode utilities, glassmorphism patterns |
| Testing | Vitest + Playwright | Vitest for unit, Playwright for E2E |
