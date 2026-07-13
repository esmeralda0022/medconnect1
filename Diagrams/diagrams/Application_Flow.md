# Application Flow Diagram

```mermaid
flowchart TD
    %% Entry points
    Landing["Landing Page"]
    Auth["Auth (Login/Register)"]
    
    Landing --> Auth
    Landing -->|"Try AI Triage"| AITriage["AI Symptom Checker Modal"]
    
    %% Role based routing
    Auth -->|"Role: PATIENT"| PatientDash["Patient Dashboard"]
    Auth -->|"Role: DOCTOR"| DoctorDash["Doctor Dashboard"]
    Auth -->|"Role: HOSPITAL"| HospDash["Hospital Dashboard"]
    
    %% Patient Flow
    PatientDash --> P_Search["Search Doctors / Specialties"]
    AITriage --> P_Search
    P_Search --> P_Profile["View Doctor Profile"]
    P_Profile --> P_Book["Select Slot & Book"]
    P_Book --> P_Pay["Payment Gateway"]
    P_Pay --> P_Confirm["Booking Confirmed"]
    
    PatientDash --> P_Vault["Health Vault / Medical Records"]
    PatientDash --> P_Video["Join Video Consultation"]
    
    %% Doctor Flow
    DoctorDash --> D_Roster["Manage Slots / Availability"]
    DoctorDash --> D_Upcoming["View Upcoming Appointments"]
    D_Upcoming --> D_Video["Start Video Consultation"]
    D_Video --> D_Prescribe["Write Prescription / Vitals"]
    D_Prescribe --> D_Save["Save to Health Vault"]
    
    %% Hospital Flow
    HospDash --> H_Stats["View Analytics & Reports"]
    HospDash --> H_Roster["Manage Affiliated Doctors"]
    H_Roster --> H_Add["Add Doctor to Roster"]
```
