# DFD Level 0 (Context Diagram)

```mermaid
flowchart TD
    P(("Patient"))
    D(("Doctor"))
    H(("Hospital"))
    
    System["MedConnect Platform"]
    
    P -->|"1. Symptoms, Booking Info, Payments"| System
    System -->|"2. AI Recommendations, Appointment Status, Medical Records"| P
    
    D -->|"3. Schedule Availability, Consultations, Prescriptions"| System
    System -->|"4. Booked Appointments, Patient History"| D
    
    H -->|"5. Hospital Data, Affiliated Doctors"| System
    System -->|"6. Analytics, Booking Aggregates"| H
```
