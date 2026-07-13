# Database Entity Relationship (ER) Diagram

```mermaid
erDiagram
    USER ||--o| DOCTOR_PROFILE : has
    USER ||--o| PATIENT_PROFILE : has
    USER ||--o| HOSPITAL_PROFILE : has
    USER ||--o{ APPOINTMENT : books
    USER ||--o{ MEDICAL_RECORD : owns
    
    HOSPITAL_PROFILE ||--o{ DOCTOR_PROFILE : affiliates
    
    DOCTOR_PROFILE ||--o{ DOCTOR_SLOT : schedules
    DOCTOR_PROFILE ||--o{ APPOINTMENT : conducts
    
    DOCTOR_SLOT ||--o| APPOINTMENT : booked_as
    
    APPOINTMENT ||--o| MEDICAL_RECORD : generates
    APPOINTMENT ||--o| REVIEW : receives
    
    USER {
        string id PK
        string email
        string phone
        string name
        enum role
    }
    
    DOCTOR_PROFILE {
        string id PK
        string userId FK
        string hospitalId FK
        json specializations
        int experience
        float consultationFee
    }
    
    HOSPITAL_PROFILE {
        string id PK
        string userId FK
        string name
        string address
    }
    
    APPOINTMENT {
        string id PK
        string doctorId FK
        string patientId FK
        string slotId FK
        enum status
        string meetingLink
    }
    
    DOCTOR_SLOT {
        string id PK
        string doctorId FK
        datetime date
        string startTime
        string endTime
        boolean isAvailable
    }
    
    MEDICAL_RECORD {
        string id PK
        string appointmentId FK
        string patientId FK
        string diagnosis
        json medications
    }
```
