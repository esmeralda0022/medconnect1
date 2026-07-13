# State Diagram (Appointment Lifecycle)

```mermaid
stateDiagram-v2
    [*] --> PENDING : "User books slot"
    
    PENDING --> CONFIRMED : "Payment Successful"
    PENDING --> CANCELLED : "Payment Failed / Timeout"
    
    CONFIRMED --> IN_PROGRESS : "Doctor starts Video/Visit"
    CONFIRMED --> CANCELLED : "User/Doctor Cancels"
    
    IN_PROGRESS --> COMPLETED : "Consultation finishes & Notes saved"
    IN_PROGRESS --> NO_SHOW : "Patient drops off / No show"
    
    COMPLETED --> [*]
    CANCELLED --> [*]
    NO_SHOW --> [*]
```
