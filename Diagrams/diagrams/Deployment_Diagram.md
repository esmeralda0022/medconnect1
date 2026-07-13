# Deployment Diagram

```mermaid
flowchart TD
    subgraph Client["Client Tier"]
        Browser["Web Browser (React/Next.js Client)"]
        Mobile["Mobile Web Browser"]
    end

    subgraph CDN["Edge & CDN"]
        VercelEdge["Vercel Edge Network"]
    end

    subgraph App_Server["Application Server (Vercel)"]
        NextJS["Next.js Node Serverless Functions"]
    end

    subgraph Databases["Database & Cache (Serverless)"]
        Postgres[(Neon Serverless Postgres)]
        Upstash[(Upstash Redis)]
    end

    subgraph External_APIs["Third-Party Services"]
        OpenRouter["OpenRouter (AI Models)"]
        Razorpay["Razorpay Payment Gateway"]
        HMS["100ms (WebRTC Video)"]
    end

    %% Connections
    Client -->|"HTTPS"| CDN
    Mobile -->|"HTTPS"| CDN
    CDN -->|"Routes to"| App_Server
    
    App_Server -->|"TCP/SSL (Prisma)"| Postgres
    App_Server -->|"HTTPS"| Upstash
    
    App_Server -->|"REST API"| OpenRouter
    App_Server -->|"REST API"| Razorpay
    Client -->|"WebRTC"| HMS
```
