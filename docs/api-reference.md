# API Reference — MedConnect

> Complete REST API documentation for all route handlers.

---

## Base URL

| Environment | URL |
|-------------|-----|
| Development | `http://localhost:3000/api` |
| Production | `https://medconnect.vercel.app/api` |

## Authentication

All authenticated endpoints require a valid NextAuth.js session. Sessions are managed via HttpOnly JWT cookies — no manual header required for browser requests.

For server-to-server or testing use:
```http
Cookie: next-auth.session-token=<jwt_token>
```

## Error Format

```json
{
  "error": "Human-readable error message"
}
```

| HTTP Status | Description |
|-------------|-------------|
| 400 | Validation error / missing fields |
| 401 | Not authenticated (no session) |
| 403 | Authenticated but insufficient role |
| 404 | Resource not found |
| 409 | Conflict (e.g., slot already booked) |
| 500 | Internal server error |

---

## AI — Symptom Analysis

### `POST /api/ai/symptoms`

Analyze patient symptoms using Google Gemini 1.5-Flash. Returns urgency, specialization recommendations, and red flags.

**Auth:** Not required · **Rate Limit:** Gemini free tier (15 RPM)

**Request:**
```json
{
  "symptoms": "I have severe chest pain and shortness of breath for 2 hours"
}
```

**Response (200):**
```json
{
  "symptoms": ["chest pain", "shortness of breath"],
  "urgency": "HIGH",
  "specializations": ["Cardiologist", "Pulmonologist"],
  "bodySystem": "Cardiovascular",
  "redFlags": ["Chest pain could indicate cardiac emergency — seek immediate care"],
  "followUpQuestions": ["How long have you had this pain?", "Is the pain radiating to your arm?"]
}
```

**Urgency Levels:** `LOW` | `MODERATE` | `HIGH` | `EMERGENCY`

---

## AI — Chat Assistant

### `POST /api/ai/chat`

Conversational health assistant powered by Google Gemini 1.5-Flash.

**Auth:** Not required

**Request:**
```json
{
  "message": "What specialist should I see for persistent knee pain?",
  "history": [
    { "role": "user", "content": "I have knee pain" },
    { "role": "assistant", "content": "How long have you had this pain?" }
  ]
}
```

**Response (200):**
```json
{
  "reply": "For persistent knee pain, I recommend seeing an Orthopedic specialist. They can evaluate..."
}
```

---

## Auth — Authentication

### `GET/POST /api/auth/[...nextauth]`

NextAuth.js authentication handlers. Handles sign-in, sign-out, and session management.

**Sign In (Credentials):**
```json
{
  "email": "patient@example.com",
  "password": "securepassword",
  "callbackUrl": "/dashboard/patient"
}
```

**Session Response (via `getServerSession`):**
```json
{
  "user": {
    "id": "clx...",
    "name": "Suryakanta Ghosh",
    "email": "patient@example.com",
    "role": "PATIENT"
  }
}
```

---

## Doctors — Profile & Search

### `GET /api/doctors`

List and search doctors with optional filters and AI-powered semantic matching.

| Param | Type | Description |
|-------|------|-------------|
| `search` | `string` | Full-text + semantic search on name, specialization |
| `specialization` | `string` | Filter by specialization (e.g., `Cardiologist`) |
| `city` | `string` | Filter by city |
| `minRating` | `number` | Minimum rating (0–5) |
| `maxFee` | `number` | Maximum consultation fee |
| `page` | `number` | Page number (default: 1) |
| `limit` | `number` | Results per page (default: 20) |

**Response (200):**
```json
{
  "doctors": [
    {
      "id": "clx...",
      "user": { "name": "Dr. Priya Sharma", "avatar": "/img/doctor.jpg" },
      "specializations": ["Cardiologist"],
      "consultationFee": 800,
      "videoConsultFee": 600,
      "rating": 4.7,
      "totalReviews": 142,
      "city": "Kolkata",
      "experience": 12,
      "isAvailable": true
    }
  ],
  "total": 45,
  "page": 1,
  "totalPages": 3
}
```

### `GET /api/doctors/[id]`

Get full doctor profile with next available slots.

**Response (200):** Full DoctorProfile with `slots[]` array of available `DoctorSlot` records.

---

## Slots — Doctor Schedule

### `GET /api/slots?doctorId=clx...`

Get available slots for a doctor.

| Param | Type | Required | Description |
|-------|------|----------|-------------|
| `doctorId` | `string` | ✅ | Doctor profile ID |
| `date` | `string` | ❌ | Filter by date (`YYYY-MM-DD`) |

**Response (200):**
```json
{
  "slots": [
    {
      "id": "clx...",
      "date": "2025-08-01",
      "startTime": "10:00",
      "endTime": "10:30",
      "isAvailable": true,
      "duration": 30
    }
  ]
}
```

### `POST /api/slots`

Create slots for a doctor. **Auth:** Required (DOCTOR role)

```json
{
  "doctorId": "clx...",
  "date": "2025-08-01",
  "slots": [
    { "startTime": "09:00", "endTime": "09:30" },
    { "startTime": "09:30", "endTime": "10:00" }
  ]
}
```

---

## Payments — Razorpay

### `POST /api/payments/create-order`

Create a Razorpay order for a consultation fee. **Auth:** Required (PATIENT)

**Request:**
```json
{
  "doctorId": "clx...",
  "slotId": "clx...",
  "amount": 80000
}
```
> Amount in paise (80000 = ₹800)

**Response (200):**
```json
{
  "orderId": "order_ABC123",
  "amount": 80000,
  "currency": "INR",
  "keyId": "rzp_test_xxx"
}
```

### `POST /api/booking`

Verify payment and create the appointment. **Auth:** Required (PATIENT)

**Request:**
```json
{
  "doctorId": "clx...",
  "slotId": "clx...",
  "razorpay_order_id": "order_ABC123",
  "razorpay_payment_id": "pay_XYZ789",
  "razorpay_signature": "hmac_signature_here",
  "symptoms": "Persistent headache",
  "type": "VIDEO"
}
```

**Validation:** Server computes `HMAC-SHA256(orderId|paymentId, secret)` and compares to `razorpay_signature`. Appointment created only on match.

**Response (201):**
```json
{
  "appointment": {
    "id": "clx...",
    "status": "CONFIRMED",
    "roomId": "room_100ms_id",
    "type": "VIDEO"
  }
}
```

---

## Appointments — Booking Lifecycle

### `GET /api/appointments`

List appointments for the authenticated user (filtered by role automatically).

| Param | Type | Description |
|-------|------|-------------|
| `status` | `string` | `PENDING` \| `CONFIRMED` \| `COMPLETED` \| `CANCELLED` \| `NO_SHOW` |
| `from` | `string` | Start date (`YYYY-MM-DD`) |
| `to` | `string` | End date (`YYYY-MM-DD`) |

### `GET /api/appointments/[id]`

Get a single appointment. **Auth:** Required (own appointment or doctor)

**Response (200):** Full `Appointment` with `doctor`, `patient`, `slot`, `review`, and `medicalRecord`.

### `PATCH /api/appointments/[id]`

Update appointment status or add notes/prescription. **Auth:** Required (DOCTOR or ADMIN)

```json
{
  "status": "COMPLETED",
  "notes": "Patient has mild hypertension. Prescribed Amlodipine 5mg.",
  "prescription": "Amlodipine 5mg — 1 tablet daily for 30 days"
}
```

---

## Video — 100ms.live

### `POST /api/hms/token`

Generate a 100ms.live JWT room token for joining a video consultation. **Auth:** Required

**Request:**
```json
{
  "roomId": "room_100ms_id",
  "role": "guest"
}
```
> `role`: `"host"` for doctors, `"guest"` for patients

**Response (200):**
```json
{
  "token": "eyJhbGci..."
}
```

---

## Health Vault — Documents

### `GET /api/records/documents`

Get all health documents for the authenticated patient. **Auth:** Required (PATIENT)

**Response (200):**
```json
{
  "documents": [
    {
      "id": "clx...",
      "name": "Blood Test Report",
      "type": "LAB_REPORT",
      "fileUrl": "/uploads/user_123/blood_report.pdf",
      "createdAt": "2025-07-10T14:30:00Z"
    }
  ]
}
```

### `POST /api/records/documents`

Upload a new health document. **Auth:** Required (PATIENT)

**Request:** `multipart/form-data`
```
file: <binary>
name: "Blood Test Report July 2025"
type: "LAB_REPORT"
```

> **Document types:** `PRESCRIPTION` | `LAB_REPORT` | `SCAN` | `VACCINATION` | `INSURANCE` | `OTHER`

**Response (201):**
```json
{
  "document": {
    "id": "clx...",
    "fileUrl": "/uploads/user_123/blood_report.pdf"
  }
}
```

---

## Medical Records

### `GET /api/records/patient`

Get all medical records (encounter notes) for the authenticated patient. **Auth:** Required

### `POST /api/records/create`

Create a new medical record/encounter note after a consultation. **Auth:** Required (DOCTOR)

```json
{
  "appointmentId": "clx...",
  "patientId": "clx...",
  "diagnosis": "Hypertension Stage 1",
  "clinicalNotes": "BP: 145/92. Patient on low-sodium diet. Started Amlodipine.",
  "prescription": "Amlodipine 5mg — 1 tablet daily",
  "followUpDate": "2025-09-01"
}
```

---

## Hospital — Admin

### `GET /api/hospital/doctors`

List all doctors affiliated with the authenticated hospital. **Auth:** Required (HOSPITAL)

### `POST /api/hospital/doctors`

Register a new doctor under the hospital. **Auth:** Required (HOSPITAL)

### `GET /api/analytics`

Role-specific analytics dashboard data. **Auth:** Required

**Response varies by role:**
```json
{
  "totalAppointments": 342,
  "todayAppointments": 12,
  "weeklyAppointments": 78,
  "totalPatients": 198,
  "totalRevenue": 274600,
  "completionRate": 0.92
}
```

---

## Reviews

### `GET /api/reviews?doctorId=clx...`

Get reviews for a doctor. Public endpoint.

| Param | Type | Description |
|-------|------|-------------|
| `doctorId` | `string` | Filter by doctor |
| `sort` | `string` | `recent` \| `highest` \| `lowest` |

### `POST /api/reviews`

Submit a review for a completed appointment. **Auth:** Required (PATIENT)

```json
{
  "appointmentId": "clx...",
  "rating": 5,
  "comment": "Dr. Sharma was thorough and patient. Highly recommend!"
}
```

**Constraint:** One review per completed appointment, only by the appointment's patient.

---

## Seed — Test Data

### `POST /api/seed`

Populate the database with sample doctors, patients, hospitals, and appointments. **Dev only.**

**Response (200):**
```json
{
  "message": "Database seeded successfully",
  "counts": {
    "users": 20,
    "doctors": 10,
    "hospitals": 2,
    "slots": 500,
    "appointments": 25
  }
}
```

> ⚠️ **Only available when `NODE_ENV !== 'production'`.**
