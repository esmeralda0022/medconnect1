# File Structure Diagram

```mermaid
flowchart LR
    Root["MedConnect/"]
    
    Root --> Prisma["prisma/"]
    Prisma --> Schema["schema.prisma (DB Schema)"]
    
    Root --> Src["src/"]
    
    Src --> App["app/"]
    App --> API["api/ (Backend Routes)"]
    App --> Dash["dashboard/ (Protected Routes)"]
    App --> Docs["doctors/ (Search Pages)"]
    
    Src --> Components["components/"]
    Components --> Chat["chat/ (AI UI)"]
    Components --> Consult["consultations/ (Video UI)"]
    Components --> DashComp["dashboard/ (Layouts)"]
    
    Src --> Lib["lib/"]
    Lib --> DB["db.ts (Prisma Client)"]
    Lib --> Embed["embeddings.ts (AI Utils)"]
    Lib --> Auth["auth.ts (JWT Utils)"]
    
    Root --> Tests["__tests__/"]
    Tests --> Integration["integration/ (API Tests)"]
```
