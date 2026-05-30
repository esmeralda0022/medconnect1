# ADR-001: Supabase Auth over NextAuth.js

## Status
**Accepted** — 2025-03-29

## Context

MedConnect needs authentication supporting:
- Phone OTP (primary login in India)
- Google OAuth (secondary)
- Role-based access control (Patient, Doctor, Hospital, Admin, Auditor)
- Row-Level Security integration with PostgreSQL

The initial plan used NextAuth.js 5.0. We reconsidered after choosing Supabase as the database.

## Decision

Use **Supabase Auth** instead of NextAuth.js.

## Rationale

| Factor | NextAuth.js | Supabase Auth | Winner |
|--------|-------------|---------------|--------|
| Phone OTP | Custom provider needed | Built-in | Supabase |
| RLS Integration | Manual JWT → RLS mapping | Native `auth.uid()` | Supabase |
| Session Management | App-level middleware | DB-level, automatic | Supabase |
| Dependencies | +1 package | Already using Supabase | Supabase |
| Social Logins | Excellent | Good (Google, GitHub, etc.) | Tie |
| Customization | Highly flexible | Moderate | NextAuth |
| Free Tier | Unlimited | 50K MAU | NextAuth |

## Consequences

### Positive
- Single auth source ↔ database (no JWT translation layer)
- Phone OTP works out-of-the-box for Indian market
- RLS policies use `auth.uid()` directly — zero custom middleware
- One fewer dependency in `package.json`

### Negative
- 50K MAU limit on free tier (sufficient for MVP)
- Less customizable than NextAuth
- Vendor lock-in to Supabase (mitigated: JWT-compatible, can migrate to Clerk/Auth.js)

### Migration Path
If Supabase Auth becomes limiting: export users → migrate to Clerk or Auth.js. JWT format is compatible.
