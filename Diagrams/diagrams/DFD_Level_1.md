# DFD Level 1

```mermaid
flowchart TD
    %% Entities
    Patient(("Patient"))
    Doctor(("Doctor"))
    
    %% Processes
    P1(("1.0 User Authentication"))
    P2(("2.0 AI Symptom Triage"))
    P3(("3.0 Appointment Booking"))
    P4(("4.0 Medical Records Management"))
    
    %% Data Stores
    D1[("D1: User DB")]
    D2[("D2: Doctor/Slot DB")]
    D3[("D3: Appointments DB")]
    D4[("D4: Records DB")]
    
    %% Flows
    Patient -->|"Credentials"| P1
    P1 -->|"Store/Verify"| D1
    
    Patient -->|"Symptoms"| P2
    P2 -->|"Query Specialists"| D2
    P2 -->|"Recommendations"| Patient
    
    Patient -->|"Select Slot & Pay"| P3
    P3 -->|"Lock Slot & Add Entry"| D3
    D3 -->|"Confirmation"| Patient
    D3 -->|"Notification"| Doctor
    
    Doctor -->|"Update Availability"| D2
    
    Doctor -->|"Add Prescription/Vitals"| P4
    P4 -->|"Save Record"| D4
    D4 -->|"View Record"| Patient
    Patient -->|"View Vault"| P4
```
