# DFD Level 2 (Appointment Booking Process 3.0)

```mermaid
flowchart TD
    Patient(("Patient"))
    Doctor(("Doctor"))
    
    P3_1(("3.1 Query Available Slots"))
    P3_2(("3.2 Process Booking Request"))
    P3_3(("3.3 Process Payment (Razorpay)"))
    P3_4(("3.4 Confirm & Notify"))
    
    D2[("D2: Doctor/Slot DB")]
    D3[("D3: Appointments DB")]
    
    Patient -->|"Search Criteria"| P3_1
    P3_1 -->|"Fetch Slots"| D2
    D2 -->|"Available Slots"| P3_1
    P3_1 -->|"Display Slots"| Patient
    
    Patient -->|"Select Slot"| P3_2
    P3_2 -->|"Create Pending Entry"| D3
    P3_2 -->|"Init Payment"| P3_3
    
    Patient -->|"Submit Payment"| P3_3
    P3_3 -->|"Verify Payment"| P3_4
    P3_4 -->|"Update Status (PAID)"| D3
    
    P3_4 -->|"Booking Confirmation"| Patient
    P3_4 -->|"New Appointment Alert"| Doctor
```
