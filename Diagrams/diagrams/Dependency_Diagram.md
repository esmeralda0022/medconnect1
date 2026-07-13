# Dependency Diagram

```mermaid
flowchart TD
    %% Core Framework
    Next["Next.js 15 (App Router)"]
    React["React 19"]
    
    %% UI & Styling
    Tailwind["Tailwind CSS 4"]
    Framer["Framer Motion"]
    Lucide["Lucide React (Icons)"]
    
    %% AI Ecosystem
    VercelAI["@ai-sdk/react (Vercel AI)"]
    Groq["@ai-sdk/groq"]
    OpenAI["@ai-sdk/openai"]
    
    %% Data & Backend
    Prisma["Prisma ORM"]
    Zod["Zod (Validation)"]
    Redis["@upstash/redis"]
    
    %% Integrations
    Razorpay["Razorpay API"]
    HMS["@100mslive/react-sdk"]
    
    %% Testing
    Vitest["Vitest"]
    TestingLib["React Testing Library"]

    %% Edges
    Next --> React
    Next --> Tailwind
    
    UI["Frontend Components"] --> Framer
    UI --> Lucide
    UI --> VercelAI
    UI --> HMS
    
    Backend["API Routes"] --> Prisma
    Backend --> Redis
    Backend --> Zod
    Backend --> Razorpay
    
    VercelAI --> Groq
    VercelAI --> OpenAI
    
    Tests["Test Suite"] --> Vitest
    Tests --> TestingLib
```
