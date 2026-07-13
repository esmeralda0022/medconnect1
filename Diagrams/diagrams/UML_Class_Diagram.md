# UML Class Diagram

```mermaid
classDiagram
    class User {
        +String id
        +String email
        +String phone
        +String name
        +Role role
        +Boolean isVerified
    }

    class PatientProfile {
        +String id
        +DateTime dateOfBirth
        +String bloodGroup
        +JSON allergies
        +JSON medicalHistory
    }

    class DoctorProfile {
        +String id
        +String registrationNumber
        +JSON specializations
        +Int experience
        +Float consultationFee
        +Float rating
        +Boolean isAvailable
    }

    class HospitalProfile {
        +String id
        +String name
        +String registrationNo
        +String address
        +Float latitude
        +Float longitude
    }

    class DoctorSlot {
        +String id
        +DateTime date
        +String startTime
        +String endTime
        +Boolean isAvailable
    }

    class Appointment {
        +String id
        +AppointmentStatus status
        +AppointmentType type
        +UrgencyLevel urgency
        +String paymentId
        +String meetingLink
    }

    class MedicalRecord {
        +String id
        +JSON vitals
        +String diagnosis
        +JSON medications
        +String instructions
    }

    class Review {
        +String id
        +Int rating
        +String comment
        +Boolean isVisible
    }

    User "1" -- "0..1" PatientProfile
    User "1" -- "0..1" DoctorProfile
    User "1" -- "0..1" HospitalProfile
    
    DoctorProfile "1" -- "0..*" DoctorSlot : has
    DoctorProfile "0..*" -- "0..1" HospitalProfile : affiliated with
    
    Appointment "1" -- "1" DoctorSlot : books
    Appointment "*" -- "1" DoctorProfile : involves
    Appointment "*" -- "1" User : booked by
    
    MedicalRecord "1" -- "1" Appointment : results from
    MedicalRecord "*" -- "1" User : belongs to
    
    Review "1" -- "1" Appointment : given for
```
