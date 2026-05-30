# Database Schema — MedConnect

> Schema design, entity relationships, RLS policies, indexing strategy, and migration guide.

---

## Table of Contents

- [Entity Relationship Diagram](#entity-relationship-diagram)
- [Tables Reference](#tables-reference)
- [Indexes & Performance](#indexes--performance)
- [Row-Level Security Policies](#row-level-security-policies)
- [PostgreSQL Extensions](#postgresql-extensions)
- [Migration Guide](#migration-guide)
- [Seed Data](#seed-data)

---

## Entity Relationship Diagram

```mermaid
erDiagram
    User ||--o| PatientProfile : "has"
    User ||--o| DoctorProfile : "has"
    User ||--o| HospitalProfile : "has"
    User ||--o{ Appointment : "books (as patient)"
    User ||--o{ Review : "writes"

    DoctorProfile ||--o{ DoctorSlot : "has"
    DoctorProfile ||--o{ Appointment : "receives"
    DoctorProfile ||--o{ Review : "receives"
    DoctorProfile }o--o| HospitalProfile : "belongs to"

    DoctorSlot ||--o| Appointment : "maps to"
    Appointment ||--o| Review : "has"

    User {
        string id PK
        string name
        string email UK
        string phone UK
        string role "PATIENT | DOCTOR | HOSPITAL | ADMIN | AUDITOR | SUPER_ADMIN | MARKETING"
        boolean verified
        string avatar
        string city
        string state
        datetime createdAt
        datetime updatedAt
    }

    PatientProfile {
        string id PK
        string userId FK_UK
        datetime dob
        string gender
        string bloodType
        string address
    }

    DoctorProfile {
        string id PK
        string userId FK_UK
        string specializations "comma-separated"
        string qualifications
        int experience
        string registrationNo UK
        float consultationFee
        float rating
        int totalReviews
        string about
        string symptoms "comma-separated"
        string languages
        string availableDays "comma-separated day numbers"
        string startTime
        string endTime
        int slotDuration
        string hospitalId FK
    }

    HospitalProfile {
        string id PK
        string userId FK_UK
        string name
        string type
        string address
        string city
        string state
        string accreditation
        string departments "comma-separated"
        float rating
        int totalReviews
        string phone
    }

    DoctorSlot {
        string id PK
        string doctorId FK
        string date
        string startTime
        string endTime
        boolean isBooked
        boolean isBlocked
        datetime createdAt
    }

    Appointment {
        string id PK
        string patientId FK
        string doctorId FK
        string hospitalId
        string slotId FK_UK
        string symptoms
        string urgency "LOW | MODERATE | HIGH | EMERGENCY"
        string aiSuggestion
        string status "PENDING | CONFIRMED | COMPLETED | CANCELLED | NO_SHOW"
        string type "IN_PERSON | VIDEO | CHAT"
        string notes
        datetime createdAt
        datetime updatedAt
    }

    Review {
        string id PK
        string appointmentId FK_UK
        string patientId FK
        string doctorId FK
        int rating "1-5"
        string comment
        boolean verified
        datetime createdAt
    }
```

---

## Tables Reference

### `User`

The central identity table. All roles (Patient, Doctor, Hospital Admin, Admin, Auditor) are users first.

| Column | Type | Constraints | Description |
|--------|------|------------|-------------|
| `id` | `String` | PK, CUID | Unique identifier |
| `name` | `String` | NOT NULL | Display name |
| `email` | `String?` | UNIQUE | Optional email |
| `phone` | `String` | UNIQUE, NOT NULL | Phone number (primary login) |
| `role` | `String` | DEFAULT `"PATIENT"` | User role enum |
| `verified` | `Boolean` | DEFAULT `true` | Account verification status |
| `avatar` | `String?` | — | Profile image URL |
| `city` | `String?` | — | User's city |
| `state` | `String?` | — | User's state |
| `createdAt` | `DateTime` | DEFAULT `now()` | Registration timestamp |
| `updatedAt` | `DateTime` | Auto-updated | Last modification |

**Relationships:** Has one `PatientProfile`, `DoctorProfile`, or `HospitalProfile`. Has many `Appointment`s and `Review`s.

---

### `PatientProfile`

Extended patient information, created after first login.

| Column | Type | Constraints | Description |
|--------|------|------------|-------------|
| `id` | `String` | PK, CUID | Unique identifier |
| `userId` | `String` | FK → User, UNIQUE | Owning user |
| `dob` | `DateTime?` | — | Date of birth |
| `gender` | `String?` | — | Gender identity |
| `bloodType` | `String?` | — | Blood type (A+, B-, etc.) |
| `address` | `String?` | — | Full address |

---

### `DoctorProfile`

Doctor-specific data including specializations, scheduling, and ratings.

| Column | Type | Constraints | Description |
|--------|------|------------|-------------|
| `id` | `String` | PK, CUID | Unique identifier |
| `userId` | `String` | FK → User, UNIQUE | Owning user |
| `specializations` | `String` | NOT NULL | Comma-separated list (e.g., `"Cardiologist,Internal Medicine"`) |
| `qualifications` | `String` | NOT NULL | Degrees (e.g., `"MBBS, MD"`) |
| `experience` | `Int` | DEFAULT `0` | Years of experience |
| `registrationNo` | `String` | UNIQUE | Medical council registration |
| `consultationFee` | `Float` | DEFAULT `0` | Fee in INR |
| `rating` | `Float` | DEFAULT `0` | Aggregate rating (1.0–5.0) |
| `totalReviews` | `Int` | DEFAULT `0` | Review count |
| `about` | `String?` | — | Bio / description |
| `symptoms` | `String` | NOT NULL | Comma-separated treatable symptoms |
| `languages` | `String` | DEFAULT `"English"` | Languages spoken |
| `availableDays` | `String` | DEFAULT `"1,2,3,4,5"` | Available day numbers (1=Mon) |
| `startTime` | `String` | DEFAULT `"09:00"` | Practice start time |
| `endTime` | `String` | DEFAULT `"17:00"` | Practice end time |
| `slotDuration` | `Int` | DEFAULT `30` | Minutes per slot |
| `hospitalId` | `String?` | FK → HospitalProfile | Affiliated hospital |

**Indexes:** `specializations`, `rating`

---

### `HospitalProfile`

Hospital/clinic entity with department and doctor management.

| Column | Type | Constraints | Description |
|--------|------|------------|-------------|
| `id` | `String` | PK, CUID | Unique identifier |
| `userId` | `String` | FK → User, UNIQUE | Admin user |
| `name` | `String` | NOT NULL | Hospital name |
| `type` | `String` | DEFAULT `"Multi-specialty"` | Hospital type |
| `address` | `String` | NOT NULL | Full address |
| `city` | `String` | NOT NULL | City |
| `state` | `String` | NOT NULL | State |
| `accreditation` | `String` | DEFAULT `""` | e.g., NABH, JCI |
| `departments` | `String` | NOT NULL | Comma-separated departments |
| `rating` | `Float` | DEFAULT `0` | Aggregate rating |
| `totalReviews` | `Int` | DEFAULT `0` | Review count |
| `phone` | `String` | NOT NULL | Contact number |

**Indexes:** `city`

---

### `DoctorSlot`

Individual time slots for booking. Generated from doctor's schedule.

| Column | Type | Constraints | Description |
|--------|------|------------|-------------|
| `id` | `String` | PK, CUID | Unique identifier |
| `doctorId` | `String` | FK → DoctorProfile | Owning doctor |
| `date` | `String` | NOT NULL | Date string (`YYYY-MM-DD`) |
| `startTime` | `String` | NOT NULL | Slot start (`HH:MM`) |
| `endTime` | `String` | NOT NULL | Slot end (`HH:MM`) |
| `isBooked` | `Boolean` | DEFAULT `false` | Whether slot is taken |
| `isBlocked` | `Boolean` | DEFAULT `false` | Doctor-blocked (e.g., break) |
| `createdAt` | `DateTime` | DEFAULT `now()` | Creation timestamp |

**Indexes:** Compound `[doctorId, date]` for fast slot lookups.

---

### `Appointment`

The core booking record linking patient, doctor, and slot.

| Column | Type | Constraints | Description |
|--------|------|------------|-------------|
| `id` | `String` | PK, CUID | Unique identifier |
| `patientId` | `String` | FK → User | Booking patient |
| `doctorId` | `String` | FK → DoctorProfile | Attending doctor |
| `hospitalId` | `String?` | — | Hospital (if applicable) |
| `slotId` | `String` | FK → DoctorSlot, UNIQUE | Booked slot (1:1) |
| `symptoms` | `String` | DEFAULT `""` | Patient-reported symptoms |
| `urgency` | `String` | DEFAULT `"MODERATE"` | `LOW`, `MODERATE`, `HIGH`, `EMERGENCY` |
| `aiSuggestion` | `String?` | — | AI analysis JSON |
| `status` | `String` | DEFAULT `"PENDING"` | Appointment lifecycle status |
| `type` | `String` | DEFAULT `"IN_PERSON"` | `IN_PERSON`, `VIDEO`, `CHAT` |
| `notes` | `String?` | — | Doctor's notes |
| `createdAt` | `DateTime` | DEFAULT `now()` | Booking timestamp |
| `updatedAt` | `DateTime` | Auto-updated | Last status change |

**Indexes:** Compound `[patientId, status]`, `[doctorId, status]`

---

### `Review`

Post-appointment patient feedback with verified status.

| Column | Type | Constraints | Description |
|--------|------|------------|-------------|
| `id` | `String` | PK, CUID | Unique identifier |
| `appointmentId` | `String` | FK → Appointment, UNIQUE | One review per appointment |
| `patientId` | `String` | FK → User | Reviewing patient |
| `doctorId` | `String` | FK → DoctorProfile | Reviewed doctor |
| `rating` | `Int` | NOT NULL | 1–5 stars |
| `comment` | `String?` | — | Text review |
| `verified` | `Boolean` | DEFAULT `true` | Auto-verified (appointment exists) |
| `createdAt` | `DateTime` | DEFAULT `now()` | Review timestamp |

**Indexes:** `doctorId`

---

## Indexes & Performance

### Current Indexes

```sql
-- DoctorProfile
CREATE INDEX idx_doctor_specializations ON DoctorProfile(specializations);
CREATE INDEX idx_doctor_rating ON DoctorProfile(rating);

-- HospitalProfile
CREATE INDEX idx_hospital_city ON HospitalProfile(city);

-- DoctorSlot (compound for fast date lookup)
CREATE INDEX idx_slot_doctor_date ON DoctorSlot(doctorId, date);

-- Appointment (compound for dashboard queries)
CREATE INDEX idx_appt_patient_status ON Appointment(patientId, status);
CREATE INDEX idx_appt_doctor_status ON Appointment(doctorId, status);

-- Review
CREATE INDEX idx_review_doctor ON Review(doctorId);
```

### Recommended Production Indexes (PostgreSQL)

```sql
-- Full-text search on doctors
CREATE INDEX idx_doctor_search ON doctor_profiles
  USING GIN (
    (name || ' ' || specializations || ' ' || symptoms)
    gin_trgm_ops
  );

-- Geospatial index (requires PostGIS + lat/lng columns)
CREATE INDEX idx_doctor_location ON doctor_profiles
  USING GIST (location);

-- Vector similarity index (requires pgvector)
CREATE INDEX idx_doctor_embedding ON doctor_profiles
  USING ivfflat (embedding vector_cosine_ops)
  WITH (lists = 100);
```

---

## Row-Level Security Policies

> RLS policies ensure data isolation at the database level. These are applied when migrating to Supabase PostgreSQL.

### User Table

```sql
-- Everyone can read basic user info
CREATE POLICY "Users are viewable by everyone" ON users
  FOR SELECT USING (true);

-- Users can only update their own record
CREATE POLICY "Users can update own" ON users
  FOR UPDATE USING (auth.uid() = id);
```

### DoctorProfile Table

```sql
-- Public: read verified doctors
CREATE POLICY "Verified doctors are public" ON doctor_profiles
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM users WHERE users.id = doctor_profiles.user_id AND users.verified = true)
  );

-- Doctors can update their own profile
CREATE POLICY "Doctors update own profile" ON doctor_profiles
  FOR UPDATE USING (auth.uid() = user_id);
```

### Appointment Table

```sql
-- Patients see their own appointments
CREATE POLICY "Patients see own appointments" ON appointments
  FOR SELECT USING (auth.uid() = patient_id);

-- Doctors see appointments assigned to them
CREATE POLICY "Doctors see own appointments" ON appointments
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM doctor_profiles WHERE doctor_profiles.id = appointments.doctor_id AND doctor_profiles.user_id = auth.uid())
  );

-- Admins see all
CREATE POLICY "Admins see all appointments" ON appointments
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.role IN ('ADMIN', 'SUPER_ADMIN'))
  );

-- Auditors read-only all financial data
CREATE POLICY "Auditors read appointments" ON appointments
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.role = 'AUDITOR')
  );
```

### Review Table

```sql
-- Reviews are public (read)
CREATE POLICY "Reviews are public" ON reviews
  FOR SELECT USING (true);

-- Only the appointment's patient can create a review
CREATE POLICY "Patients create own reviews" ON reviews
  FOR INSERT WITH CHECK (auth.uid() = patient_id);
```

---

## PostgreSQL Extensions

Enable these in Supabase SQL Editor before using:

```sql
-- Fuzzy text search
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- Accent-insensitive search
CREATE EXTENSION IF NOT EXISTS unaccent;

-- Geospatial queries
CREATE EXTENSION IF NOT EXISTS postgis;

-- Vector embeddings
CREATE EXTENSION IF NOT EXISTS vector;
```

---

## Migration Guide

### Development (SQLite via Prisma)

```bash
# Generate Prisma client from schema
bun run db:generate

# Push schema to SQLite (no migration files)
bun run db:push

# Create migration (for production)
bun run db:migrate

# Reset database (destructive!)
bun run db:reset
```

### Production (Supabase PostgreSQL)

1. **Update `prisma/schema.prisma`:**

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")  // For migrations
}
```

2. **Update `.env`:**

```env
DATABASE_URL="postgresql://postgres:[PASSWORD]@db.[PROJECT].supabase.co:5432/postgres?pgbouncer=true"
DIRECT_URL="postgresql://postgres:[PASSWORD]@db.[PROJECT].supabase.co:5432/postgres"
```

3. **Run migration:**

```bash
bunx prisma migrate deploy
```

### Schema Changes Workflow

```
1. Edit prisma/schema.prisma
2. Run: bun run db:generate (update client types)
3. Run: bun run db:push (dev) or bun run db:migrate (prod)
4. Test queries in application
5. Update RLS policies if new table/column added
```

---

## Seed Data

Seed the database with sample data for development:

```bash
# Via API route
curl -X POST http://localhost:3000/api/seed
```

This creates:
- Sample users for each role (Patient, Doctor, Hospital Admin, Admin)
- 10+ doctor profiles across specializations
- 2 hospitals with affiliated doctors
- Pre-generated slots for the next 7 days
- Sample appointments and reviews

> See [api/seed/route.ts](../src/app/api/seed/) for the seed implementation.
