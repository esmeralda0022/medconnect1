# Database Schema — MedConnect

> Prisma schema, entity relationships, model reference, and migration guide for Neon PostgreSQL.

---

## Table of Contents

- [Entity Relationship Diagram](#entity-relationship-diagram)
- [Models Reference](#models-reference)
- [Enums](#enums)
- [Indexes & Performance](#indexes--performance)
- [Migration Guide](#migration-guide)

---

## Entity Relationship Diagram

```mermaid
erDiagram
    User ||--o| DoctorProfile : "has"
    User ||--o| PatientProfile : "has"
    User ||--o| HospitalProfile : "has"
    User ||--o{ Appointment : "books as patient"
    User ||--o{ Review : "writes"
    User ||--o{ MedicalRecord : "has (as patient)"
    User ||--o{ HealthDocument : "has"
    User ||--o| WaSession : "has"
    User ||--o{ AuditLog : "has"

    DoctorProfile ||--o{ DoctorSlot : "has"
    DoctorProfile ||--o{ Appointment : "receives"
    DoctorProfile ||--o{ Review : "receives"
    DoctorProfile ||--o{ MedicalRecord : "creates"
    DoctorProfile }o--o| HospitalProfile : "affiliated with"

    DoctorSlot ||--o| Appointment : "maps to"

    Appointment ||--o| Review : "has"
    Appointment ||--o| MedicalRecord : "generates"
    Appointment ||--o{ AuditLog : "tracked"

    HealthDocument {
        string id PK
        string userId FK
        string name
        string type
        string fileUrl
        int fileSize
        string mimeType
        datetime createdAt
    }

    User {
        string id PK
        string email UK
        string phone UK
        string name
        string passwordHash
        Role role
        boolean isVerified
        boolean isActive
        datetime createdAt
    }

    DoctorProfile {
        string id PK
        string userId FK_UK
        string hospitalId FK
        Json specializations
        Json qualifications
        int experience
        string about
        float consultationFee
        float videoConsultFee
        float rating
        int totalReviews
        boolean isVerified
        boolean isAvailable
    }

    PatientProfile {
        string id PK
        string userId FK_UK
        datetime dateOfBirth
        string gender
        string bloodGroup
        Json allergies
        Json medicalHistory
        string emergencyContact
    }

    HospitalProfile {
        string id PK
        string userId FK_UK
        string name
        string registrationNo
        Json facilities
        string address
        string city
        boolean isVerified
    }

    DoctorSlot {
        string id PK
        string doctorId FK
        DateTime date
        string startTime
        string endTime
        int duration
        boolean isAvailable
        boolean isBlocked
        boolean isRecurring
    }

    Appointment {
        string id PK
        string doctorId FK
        string patientId FK
        string slotId FK_UK
        AppointmentStatus status
        AppointmentType type
        UrgencyLevel urgency
        string symptoms
        string paymentId
        string paymentStatus
        float fee
        boolean isPaid
        string roomId
        string prescription
        string notes
        boolean isCompleted
    }

    MedicalRecord {
        string id PK
        string patientId FK
        string doctorId FK
        string appointmentId FK_UK
        string diagnosis
        string clinicalNotes
        string prescription
        datetime followUpDate
    }

    Review {
        string id PK
        string doctorId FK
        string patientId FK
        string appointmentId FK_UK
        int rating
        string comment
    }

    AuditLog {
        string id PK
        string userId FK
        string appointmentId FK
        AuditAction action
        Json metadata
        datetime createdAt
    }
```

---

## Models Reference

### `User`

Core user record shared by all roles.

| Field | Type | Description |
|-------|------|-------------|
| `id` | `String` (CUID) | Primary key |
| `email` | `String?` (unique) | Login email |
| `phone` | `String?` (unique) | Phone number |
| `passwordHash` | `String?` | bcrypt hash |
| `name` | `String` | Display name |
| `role` | `Role` | `PATIENT \| DOCTOR \| HOSPITAL \| ADMIN \| AUDITOR \| SUPER_ADMIN \| MARKETING` |
| `isVerified` | `Boolean` | Account verified |
| `isActive` | `Boolean` | Account active |
| `avatar` | `String?` | Profile image URL |
| `supabaseId` | `String?` | Legacy field (kept for seed compatibility) |

---

### `DoctorProfile`

Extended profile for users with `DOCTOR` role.

| Field | Type | Description |
|-------|------|-------------|
| `userId` | `String` (FK, unique) | Links to `User` |
| `hospitalId` | `String?` (FK) | Affiliated `HospitalProfile` |
| `specializations` | `Json` | Array of specialization strings |
| `qualifications` | `Json` | Array of qualification strings |
| `experience` | `Int` | Years of experience |
| `about` | `String?` | Doctor bio |
| `consultationFee` | `Float` | In-person fee (₹) |
| `videoConsultFee` | `Float?` | Video consultation fee (₹) |
| `rating` | `Float` | Average rating (0–5), auto-computed |
| `totalReviews` | `Int` | Total review count |
| `isVerified` | `Boolean` | Admin-verified |
| `isAvailable` | `Boolean` | Currently accepting patients |
| `city`, `state`, `address` | `String?` | Location |
| `latitude`, `longitude` | `Float?` | For proximity search |

---

### `PatientProfile`

Extended profile for users with `PATIENT` role.

| Field | Type | Description |
|-------|------|-------------|
| `userId` | `String` (FK, unique) | Links to `User` |
| `dateOfBirth` | `DateTime?` | Date of birth |
| `gender` | `String?` | Gender |
| `bloodGroup` | `String?` | Blood group (A+, O-, etc.) |
| `allergies` | `Json?` | Array of known allergies |
| `medicalHistory` | `Json?` | Past medical conditions |
| `emergencyContact` | `String?` | Emergency contact number |

---

### `HospitalProfile`

Extended profile for users with `HOSPITAL` role.

| Field | Type | Description |
|-------|------|-------------|
| `userId` | `String` (FK, unique) | Links to `User` |
| `name` | `String` | Hospital name |
| `registrationNo` | `String?` | Official registration number |
| `facilities` | `Json?` | Array of facility names |
| `address`, `city`, `state` | `String?` | Location |
| `latitude`, `longitude` | `Float?` | GPS coordinates |
| `website`, `phone` | `String?` | Contact |
| `isVerified` | `Boolean` | Admin-verified |
| `doctors` | `DoctorProfile[]` | Affiliated doctors |

---

### `DoctorSlot`

A bookable time slot for a doctor.

| Field | Type | Description |
|-------|------|-------------|
| `doctorId` | `String` (FK) | Owning doctor |
| `date` | `DateTime` | Slot date |
| `startTime` | `String` | e.g., `"09:00"` |
| `endTime` | `String` | e.g., `"09:30"` |
| `duration` | `Int` | Minutes (default: 30) |
| `isAvailable` | `Boolean` | Can be booked |
| `isBlocked` | `Boolean` | Manually blocked by doctor |
| `isRecurring` | `Boolean` | Recurring schedule slot |
| `recurringDay` | `Int?` | 0=Sunday, 1=Monday, etc. |
| `bufferMinutes` | `Int` | Break after slot |
| `lockedUntil` | `DateTime?` | Temporary optimistic lock during payment |

---

### `Appointment`

A confirmed or pending booking linking patient ↔ doctor ↔ slot.

| Field | Type | Description |
|-------|------|-------------|
| `doctorId` | `String` (FK) | Attending doctor |
| `patientId` | `String` (FK) | Booking patient |
| `slotId` | `String` (FK, unique) | Booked slot |
| `status` | `AppointmentStatus` | `PENDING \| CONFIRMED \| IN_PROGRESS \| COMPLETED \| CANCELLED \| NO_SHOW` |
| `type` | `AppointmentType` | `IN_PERSON \| VIDEO \| PHONE` |
| `urgency` | `UrgencyLevel` | `LOW \| MODERATE \| HIGH \| EMERGENCY` |
| `symptoms` | `String?` | Patient's reported symptoms |
| `paymentId` | `String?` | Razorpay payment ID |
| `paymentStatus` | `String?` | `PENDING \| PAID \| REFUNDED` |
| `fee` | `Float?` | Amount charged |
| `isPaid` | `Boolean` | Payment confirmed |
| `roomId` | `String?` | 100ms.live room ID (VIDEO only) |
| `meetingLink` | `String?` | Video meeting link |
| `prescription` | `String?` | Doctor's prescription text |
| `notes` | `String?` | Clinical notes |
| `isCompleted` | `Boolean` | Consultation done |
| `completedAt` | `DateTime?` | Timestamp of completion |

---

### `MedicalRecord`

SOAP-format clinical note created by doctor post-consultation.

| Field | Type | Description |
|-------|------|-------------|
| `patientId` | `String` (FK) | Patient user |
| `doctorId` | `String` (FK) | Treating doctor |
| `appointmentId` | `String` (FK, unique) | Linked appointment |
| `diagnosis` | `String?` | Primary diagnosis |
| `clinicalNotes` | `String?` | SOAP notes |
| `prescription` | `String?` | Medications prescribed |
| `followUpDate` | `DateTime?` | Scheduled follow-up |

---

### `HealthDocument`

Patient-uploaded health documents (Health Vault).

| Field | Type | Description |
|-------|------|-------------|
| `userId` | `String` (FK) | Owning patient |
| `name` | `String` | Document display name |
| `type` | `String` | `PRESCRIPTION \| LAB_REPORT \| SCAN \| VACCINATION \| INSURANCE \| OTHER` |
| `fileUrl` | `String` | Path: `/uploads/{userId}/{filename}` |
| `fileSize` | `Int?` | File size in bytes |
| `mimeType` | `String?` | MIME type |

---

### `Review`

Post-appointment patient review of a doctor.

| Field | Type | Description |
|-------|------|-------------|
| `doctorId` | `String` (FK) | Reviewed doctor |
| `patientId` | `String` (FK) | Reviewing patient |
| `appointmentId` | `String` (FK, unique) | One review per appointment |
| `rating` | `Int` | 1–5 stars |
| `comment` | `String?` | Review text |

---

### `AuditLog`

Immutable financial event log.

| Field | Type | Description |
|-------|------|-------------|
| `userId` | `String` (FK) | Actor |
| `appointmentId` | `String?` (FK) | Related appointment |
| `action` | `AuditAction` | Event type |
| `metadata` | `Json` | Raw Razorpay event data |

---

## Enums

```prisma
enum Role {
  PATIENT
  DOCTOR
  HOSPITAL
  ADMIN
  SUPER_ADMIN
  AUDITOR
  MARKETING
}

enum AppointmentStatus {
  PENDING
  CONFIRMED
  IN_PROGRESS
  COMPLETED
  CANCELLED
  NO_SHOW
}

enum AppointmentType {
  IN_PERSON
  VIDEO
  PHONE
}

enum UrgencyLevel {
  LOW
  MODERATE
  HIGH
  EMERGENCY
}

enum AuditAction {
  PAYMENT_CREATED
  PAYMENT_CONFIRMED
  PAYMENT_FAILED
  REFUND_INITIATED
  REFUND_COMPLETED
  APPOINTMENT_CREATED
  APPOINTMENT_CANCELLED
}
```

---

## Indexes & Performance

```prisma
// User lookups
@@index([supabaseId])
@@index([phone])
@@index([email])

// Slot availability query
@@index([doctorId, date])
@@index([isAvailable])

// Doctor search
@@index([city])
@@index([rating])
```

**Full-text search** is handled via Prisma's `fullTextSearchPostgres` preview feature + `@@index` with PostgreSQL's built-in FTS capabilities on `specializations` and `name` fields.

**Vector similarity** (doctor embeddings) uses `pgvector` extension. Embeddings stored as `Float[]` or via raw SQL `vector` type for semantic doctor matching.

---

## Migration Guide

### Setup (First Time)

```bash
# Generate Prisma client
npx prisma generate

# Push schema to Neon (creates tables without migrations)
npx prisma db push

# (Optional) Seed sample data
npm run db:seed
```

### After Schema Changes

```bash
# Push schema changes (dev — no migration file)
npx prisma db push

# OR for production (generates migration file)
npx prisma migrate dev --name "describe_your_change"

# Regenerate client after any schema change
npx prisma generate
```

### Viewing Data

```bash
# Open Prisma Studio (visual database browser)
npm run db:studio
# → http://localhost:5555
```

### Reset (Destructive!)

```bash
# Wipes all data and re-pushes schema
npm run db:reset
```

> ⚠️ **Never run `db:reset` in production.** Always use `prisma migrate deploy` for production schema changes.

---

## Neon-Specific Notes

MedConnect uses the **Neon serverless driver** for edge-compatible database access:

```typescript
// src/lib/prisma.ts
import { PrismaClient } from '@prisma/client'
import { PrismaNeon } from '@prisma/adapter-neon'
import { Pool } from '@neondatabase/serverless'

const pool = new Pool({ connectionString: process.env.DATABASE_URL })
const adapter = new PrismaNeon(pool)
const prisma = new PrismaClient({ adapter })
```

**Two connection strings are required:**
- `DATABASE_URL` — Neon **pooled** connection (for API routes in Vercel serverless functions)
- `DIRECT_URL` — Neon **direct** connection (for `prisma db push` and migrations)
