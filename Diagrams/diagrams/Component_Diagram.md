# Component Diagram

```mermaid
flowchart LR
    subgraph UI_Layer["UI Layer (React)"]
        Landing["Landing Page Components"]
        Dashboard["Dashboard Layouts"]
        DoctorSearch["Doctor Search UI"]
        AIChat["AI Chat Interface"]
        VideoRoom["WebRTC Video Room"]
    end

    subgraph Logic_Layer["Business Logic (Next.js server)"]
        AuthService["Auth Service (JWT)"]
        AIService["AI Routing Service"]
        SlotService["Availability Service"]
        PaymentService["Payment Service"]
    end

    subgraph Data_Layer["Data & External Services"]
        Prisma["Prisma ORM"]
        Redis["Redis Cache"]
        LLM["OpenRouter LLM"]
        Razorpay["Razorpay API"]
        HMS["100ms Video SDK"]
    end

    %% Wiring
    Landing --> AuthService
    Dashboard --> SlotService
    DoctorSearch --> SlotService
    AIChat --> AIService
    VideoRoom --> HMS
    
    AuthService --> Prisma
    SlotService --> Prisma
    PaymentService --> Prisma
    PaymentService --> Razorpay
    AIService --> LLM
    AIService --> Redis
```
