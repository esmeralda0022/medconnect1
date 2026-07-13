# Sequence Diagram: AI Triage to Booking Flow

```mermaid
sequenceDiagram
    actor Patient
    participant Frontend as "MedConnect Client"
    participant TriageAPI as "/api/ai/symptoms"
    participant LLM as "OpenRouter (LLM)"
    participant SearchAPI as "/api/doctors/search"
    participant ApptAPI as "/api/appointments"
    participant DB as "PostgreSQL (Prisma)"

    Patient->>Frontend: "Enter Symptoms (e.g. Chest Pain)"
    Frontend->>TriageAPI: "POST Symptoms"
    TriageAPI->>LLM: "Request Triage Analysis"
    LLM-->>TriageAPI: "JSON: Specialization, Urgency"
    TriageAPI-->>Frontend: "Return Recommended Specialist"
    
    Patient->>Frontend: "Click 'Find Doctor'"
    Frontend->>SearchAPI: "GET ?specialization=Cardiologist"
    SearchAPI->>DB: "Query Doctors & Slots"
    DB-->>SearchAPI: "Return Results"
    SearchAPI-->>Frontend: "Display Doctors"
    
    Patient->>Frontend: "Select Slot & Confirm"
    Frontend->>ApptAPI: "POST Booking Request"
    ApptAPI->>DB: "Lock Slot & Create Appointment"
    DB-->>ApptAPI: "Appointment Details"
    ApptAPI-->>Frontend: "Success Response"
```
