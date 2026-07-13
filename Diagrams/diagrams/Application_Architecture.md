# Application Architecture Diagram

```mermaid
flowchart TD
    subgraph Frontend["Frontend (Next.js 15 App Router)"]
        UI["React UI Components"]
        SC["Server Components"]
        CC["Client Components"]
        Hooks["Custom Hooks"]
    end

    subgraph Backend["Backend (Next.js Route Handlers)"]
        AuthAPI["Auth & Session API"]
        ApptAPI["Appointments API"]
        AI_API["AI Triage & Chat API"]
        PayAPI["Payments API (Razorpay)"]
    end

    subgraph External_Services["External Services"]
        DB[(Neon PostgreSQL)]
        Redis[(Upstash Redis)]
        OpenRouter["OpenRouter / Groq (AI)"]
        Razorpay["Razorpay Gateway"]
        Video["100ms Video SDK"]
    end

    %% Interactions
    UI --> SC
    UI --> CC
    SC --> Backend
    CC --> Backend
    
    Backend -->|Prisma Client| DB
    Backend -->|Caching| Redis
    AI_API -->|LLM Requests| OpenRouter
    PayAPI -->|Transactions| Razorpay
    CC -->|WebRTC| Video
```
