# API Reference — MedConnect

> Complete REST API documentation for all endpoints.

---

## Base URL

| Environment | URL |
|-------------|-----|
| Development | `http://localhost:3000/api` |
| Production | `https://medconnect.vercel.app/api` |

## Authentication

Authenticated endpoints require a valid session via Supabase Auth JWT.

```http
Authorization: Bearer <supabase_jwt_token>
```

## Error Format

```json
{
  "error": "Human-readable error message",
  "code": "ERROR_CODE"
}
```

| HTTP Status | Code | Description |
|-------------|------|-------------|
| 400 | `VALIDATION_ERROR` | Invalid request body/params |
| 401 | `UNAUTHORIZED` | Missing or invalid auth token |
| 403 | `FORBIDDEN` | Insufficient permissions |
| 404 | `NOT_FOUND` | Resource not found |
| 409 | `CONFLICT` | Double-booking or duplicate |
| 429 | `RATE_LIMITED` | Too many requests |
| 500 | `INTERNAL_ERROR` | Server error |

---

## AI — Symptom Analysis

### `POST /api/ai/symptoms`

Analyze patient symptoms using multi-model AI cascade. Returns urgency, specializations, and red flags.

**Auth:** Not required ⸱ **Rate Limit:** 10 req/min per IP

**Request:**
```json
{
  "symptoms": "I have severe chest pain and shortness of breath",
  "language": "en"
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `symptoms` | `string` | ✅ | Natural language symptom description |
| `language` | `string` | ❌ | Input language (auto-detected) |

**Response (200):**
```json
{
  "symptoms": ["chest pain", "shortness of breath"],
  "urgency": "HIGH",
  "specializations": ["Cardiologist", "Pulmonologist"],
  "bodySystem": "Cardiovascular",
  "redFlags": ["Chest pain could indicate cardiac emergency"],
  "followUpQuestions": ["How long have you had this pain?"]
}
```

**AI Model Cascade:** Redis cache → Gemini 2.0 Flash → Gemini 1.5 Flash → Groq Llama 3.3 70B

---

## Auth — Authentication

### `POST /api/auth/login`

Login or register with phone + role.

**Request:**
```json
{
  "phone": "+919876543210",
  "name": "Raj Kumar",
  "role": "PATIENT"
}
```

**Response (200):**
```json
{
  "user": { "id": "clx...", "name": "Raj Kumar", "phone": "+919876543210", "role": "PATIENT" },
  "token": "eyJhbGciOi..."
}
```

---

## Doctors — Profile & Search

### `GET /api/doctors`

List/search doctors with optional filters.

| Param | Type | Default | Description |
|-------|------|---------|-------------|
| `search` | `string` | — | Fuzzy search on name, specializations, symptoms |
| `specialization` | `string` | — | Filter by specialization |
| `city` | `string` | — | Filter by city |
| `minRating` | `number` | — | Minimum rating |
| `maxFee` | `number` | — | Maximum consultation fee |
| `page` | `number` | `1` | Page number |
| `limit` | `number` | `20` | Results per page |

**Response (200):**
```json
{
  "doctors": [{ "id": "clx...", "user": { "name": "Dr. Priya Sharma" }, "specializations": "Cardiologist", "rating": 4.7, "consultationFee": 800 }],
  "total": 150,
  "page": 1,
  "totalPages": 8
}
```

### `GET /api/doctors/:id`

Get full doctor profile with next available slots.

### `POST /api/doctors`

Create/update doctor profile. **Auth:** Required (DOCTOR role)

---

## Appointments — Booking Lifecycle

### `POST /api/appointments`

Book an appointment. **Auth:** Required (PATIENT role)

**Request:**
```json
{
  "doctorId": "clx...",
  "slotId": "clx...",
  "symptoms": "Persistent chest pain",
  "urgency": "HIGH",
  "type": "IN_PERSON"
}
```

**Response (201):** Appointment object with status `PENDING`
**Error (409):** `"Slot is already booked"`

### `GET /api/appointments`

List appointments for authenticated user. Filtered by role automatically.

| Param | Type | Description |
|-------|------|-------------|
| `status` | `string` | Filter: `PENDING`, `CONFIRMED`, `COMPLETED`, `CANCELLED` |
| `from` | `string` | Start date (`YYYY-MM-DD`) |
| `to` | `string` | End date (`YYYY-MM-DD`) |

### `PATCH /api/appointments/:id`

Update status. **Auth:** Required (DOCTOR or ADMIN)

```json
{ "status": "CONFIRMED", "notes": "Bring previous ECG reports" }
```

---

## Slots — Doctor Schedule

### `GET /api/slots?doctorId=clx...`

Get available slots for a doctor.

| Param | Type | Required | Description |
|-------|------|----------|-------------|
| `doctorId` | `string` | ✅ | Doctor profile ID |
| `date` | `string` | ❌ | Specific date (`YYYY-MM-DD`) |

### `POST /api/slots`

Bulk-create slots. **Auth:** Required (DOCTOR)

```json
{
  "doctorId": "clx...",
  "date": "2025-03-30",
  "slots": [
    { "startTime": "09:00", "endTime": "09:30" },
    { "startTime": "09:30", "endTime": "10:00" }
  ]
}
```

### `PATCH /api/slots/:id`

Block/unblock slot. **Auth:** Required (DOCTOR)

---

## Reviews — Patient Feedback

### `GET /api/reviews?doctorId=clx...`

Get reviews for a doctor. Public endpoint.

| Param | Type | Description |
|-------|------|-------------|
| `doctorId` | `string` | Filter by doctor |
| `sort` | `string` | `recent` \| `highest` \| `lowest` |

### `POST /api/reviews`

Submit review for completed appointment. **Auth:** Required (PATIENT)

```json
{ "appointmentId": "clx...", "rating": 5, "comment": "Excellent doctor." }
```

**Constraints:** One review per completed appointment, only by the appointment's patient.

---

## Hospitals

### `GET /api/hospitals` — List hospitals (optional `city` filter)
### `GET /api/hospitals/:id` — Hospital with affiliated doctors
### `POST /api/hospitals` — Create/update. **Auth:** Required (HOSPITAL role)

---

## Dashboard — Analytics

### `GET /api/dashboard`

Role-specific analytics. **Auth:** Required

Returns: `totalUsers`, `totalDoctors`, `totalAppointments`, `todayAppointments`, `weeklyAppointments`, `departmentLoad`, etc.

---

## Seed — Test Data

### `POST /api/seed`

Populate database with sample data. **Dev only.**

```json
{ "message": "Database seeded", "counts": { "users": 15, "doctorProfiles": 10, "slots": 350 } }
```

> ⚠️ Disable in production.
