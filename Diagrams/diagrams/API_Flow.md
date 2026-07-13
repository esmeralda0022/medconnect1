# API Flow Architecture

```mermaid
flowchart LR
    Client["Client App"]
    
    subgraph API_Layer["Next.js Route Handlers"]
        Auth["/api/auth/*"]
        Doctors["/api/doctors/*"]
        Appts["/api/appointments/*"]
        AI["/api/ai/*"]
    end
    
    subgraph Middlewares["Middleware & Utils"]
        JWT["JWT Verifier"]
        RateLimit["Redis Rate Limiter"]
    end
    
    subgraph Services["Core Services"]
        Prisma["Prisma ORM"]
        Groq["Groq SDK (LLM)"]
        Razorpay["Razorpay Node SDK"]
    end
    
    Client -->|Req| Middlewares
    Middlewares --> Auth
    Middlewares --> Doctors
    Middlewares --> Appts
    Middlewares --> AI
    
    Auth --> Prisma
    Doctors --> Prisma
    Appts --> Prisma
    Appts --> Razorpay
    AI --> Prisma
    AI --> Groq
```
