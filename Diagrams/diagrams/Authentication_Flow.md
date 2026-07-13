# Authentication Flow

```mermaid
sequenceDiagram
    actor User
    participant Client as "Next.js Frontend"
    participant AuthAPI as "/api/auth/verify"
    participant DB as "PostgreSQL (Prisma)"
    participant Token as "JWT Utility"

    User->>Client: "Enters Phone Number & OTP"
    Client->>AuthAPI: "POST /api/auth/verify {phone, otp}"
    
    AuthAPI->>DB: "Check if User exists"
    alt User exists
        DB-->>AuthAPI: "Return User Record"
    else New User
        AuthAPI->>DB: "Create New User"
        DB-->>AuthAPI: "Return New User Record"
    end
    
    AuthAPI->>Token: "Generate JWT Token (userId, role)"
    Token-->>AuthAPI: "Signed JWT"
    
    AuthAPI-->>Client: "Set HTTP-Only Cookie (jwt)"
    Client->>User: "Redirect to Dashboard based on Role"
```
