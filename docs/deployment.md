# Deployment Guide — MedConnect

> Zero-cost deployment to production with Vercel + Supabase.

---

## Table of Contents

- [Prerequisites](#prerequisites)
- [Development Setup](#development-setup)
- [Production Deployment](#production-deployment)
- [Environment Variables](#environment-variables)
- [Database Migration](#database-migration)
- [Cost Projections](#cost-projections)
- [Monitoring Setup](#monitoring-setup)
- [Rollback Strategy](#rollback-strategy)

---

## Prerequisites

| Tool | Version | Purpose |
|------|---------|---------|
| Node.js | 18+ | Runtime |
| Bun | 1.0+ | Package manager & runtime |
| Git | Latest | Version control |

### Required Accounts (All Free Tier)

| Service | Sign Up | Purpose |
|---------|---------|---------|
| [Supabase](https://supabase.com) | GitHub login | Database, Auth, Storage |
| [Vercel](https://vercel.com) | GitHub login | Hosting |
| [Google AI Studio](https://aistudio.google.com) | Google account | Gemini API key |
| [Groq](https://console.groq.com) | Email | Fallback AI API key |
| [Upstash](https://upstash.com) | GitHub login | Redis cache |

### Optional Accounts

| Service | Purpose | When Needed |
|---------|---------|-------------|
| [Razorpay](https://razorpay.com) | Payments | When enabling paid bookings |
| [Resend](https://resend.com) | Email | When enabling email notifications |
| [Daily.co](https://daily.co) | Video | When enabling video consultations |
| [Sentry](https://sentry.io) | Error tracking | Production monitoring |
| [PostHog](https://posthog.com) | Analytics | User behavior tracking |

---

## Development Setup

```bash
# 1. Clone repository
git clone https://github.com/your-org/medconnect.git
cd medconnect

# 2. Install dependencies
bun install

# 3. Create environment file
cp .env.example .env
# Minimum: DATABASE_URL=file:./prisma/db/dev.db

# 4. Generate Prisma client
bun run db:generate

# 5. Push schema to SQLite
bun run db:push

# 6. Start dev server
bun run dev
# → http://localhost:3000

# 7. Seed sample data (optional)
curl -X POST http://localhost:3000/api/seed
```

---

## Production Deployment

### Step 1: Create Supabase Project

1. Go to [supabase.com](https://supabase.com) → New Project
2. Choose region closest to your users (Asia South for India)
3. Save the generated database password
4. Enable extensions in SQL Editor:

```sql
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE EXTENSION IF NOT EXISTS unaccent;
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS vector;
```

### Step 2: Update Prisma for PostgreSQL

Edit `prisma/schema.prisma`:

```prisma
datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")
}
```

### Step 3: Deploy to Vercel

```bash
# Install Vercel CLI
bun add -g vercel

# Login
vercel login

# Deploy
vercel --prod
```

Or connect via Vercel Dashboard → Import Git Repository.

### Step 4: Configure Environment Variables

In Vercel Dashboard → Settings → Environment Variables, add all variables from the [Environment Variables](#environment-variables) section.

### Step 5: Run Database Migration

```bash
# From local machine with DIRECT_URL pointing to Supabase
bunx prisma migrate deploy
```

### Step 6: Setup Supabase Auth

1. Supabase Dashboard → Authentication → Providers
2. Enable **Phone** (configure Twilio/MessageBird)
3. Enable **Google** OAuth (add client ID/secret)
4. Set redirect URLs: `https://your-domain.vercel.app/**`

### Step 7: Verify Deployment

```bash
# Check app loads
curl -I https://your-domain.vercel.app

# Check API health
curl https://your-domain.vercel.app/api

# Seed production data (if needed)
curl -X POST https://your-domain.vercel.app/api/seed
```

---

## Environment Variables

### Required (Production)

```env
# Database (Supabase PostgreSQL)
DATABASE_URL="postgresql://postgres:[PASSWORD]@db.[PROJECT].supabase.co:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://postgres:[PASSWORD]@db.[PROJECT].supabase.co:5432/postgres"

# Supabase
SUPABASE_URL="https://[PROJECT].supabase.co"
SUPABASE_ANON_KEY="eyJ..."
SUPABASE_SERVICE_KEY="eyJ..."

# AI
GOOGLE_AI_API_KEY="AIza..."
```

### Optional

```env
# AI Fallback
GROQ_API_KEY="gsk_..."

# Cache
UPSTASH_REDIS_URL="https://..."
UPSTASH_REDIS_TOKEN="AX..."

# Payments
RAZORPAY_KEY_ID="rzp_test_..."
RAZORPAY_KEY_SECRET="..."

# Notifications
RESEND_API_KEY="re_..."
WA_PHONE_ID="..."
WA_ACCESS_TOKEN="..."
WA_VERIFY_TOKEN="..."

# Video
DAILY_API_KEY="..."

# Monitoring
SENTRY_DSN="https://...@sentry.io/..."
POSTHOG_KEY="phc_..."
NEXT_PUBLIC_POSTHOG_HOST="https://app.posthog.com"
```

---

## Database Migration

### SQLite → PostgreSQL

```bash
# 1. Export current data (if any)
sqlite3 prisma/db/dev.db ".dump" > backup.sql

# 2. Update schema provider
# Change "sqlite" to "postgresql" in schema.prisma

# 3. Generate new migration
bunx prisma migrate dev --name init_postgresql

# 4. Deploy to production
DATABASE_URL="..." bunx prisma migrate deploy
```

### Schema Update Workflow

```bash
# 1. Edit schema.prisma
# 2. Generate migration
bun run db:migrate
# 3. Deploy
bunx prisma migrate deploy
# 4. Update RLS policies (if needed)
```

---

## Cost Projections

| Milestone | Users | Monthly Cost | Revenue Needed |
|-----------|-------|-------------|----------------|
| **Launch** | 0 – 100 | **$0** | $0 |
| **Traction** | 100 – 1K | **$0** | $0 |
| **Growing** | 1K – 3K | **$0** | $0 |
| **Scaling** | 3K – 5K | **~$50** | 50 bookings × ₹50 = ₹2,500 |
| **Revenue** | 5K – 10K | **~$180** | 180 bookings × ₹50 |

### Cost Triggers

| Service | Free Limit | Upgrade Trigger | Upgrade Cost |
|---------|-----------|-----------------|-------------|
| Supabase DB | 500MB | >500MB data | $25/mo (Pro) |
| Vercel | 100GB bandwidth | >100GB | $20/mo (Pro) |
| Upstash | 10K cmds/day | >10K daily commands | ~$10/mo |
| Daily.co | 2K mins/mo | >40 video consults/mo | $15/mo |
| Resend | 100 emails/day | >100 daily emails | $20/mo |
| Gemini | 1,500 RPD | RPD exceeded regularly | ~$20/mo |

---

## Monitoring Setup

### 1. Sentry (Error Tracking)

```bash
bun add @sentry/nextjs
bunx @sentry/wizard@latest -i nextjs
```

### 2. PostHog (Analytics)

```bash
bun add posthog-js
```

### 3. UptimeRobot (Uptime Monitoring)

Add monitors for:
- `https://your-domain.vercel.app` (main site)
- `https://your-domain.vercel.app/api` (API health)
- `https://[project].supabase.co` (database)

### 4. Axiom (Logging)

Configure structured logging in Edge Functions and API routes.

---

## Rollback Strategy

### Vercel Rollback

```bash
# List recent deployments
vercel ls

# Rollback to previous deployment
vercel rollback [deployment-url]
```

### Database Rollback

```bash
# Rollback last migration
bunx prisma migrate resolve --rolled-back [migration_name]
```

### Service Fallbacks

| Service | Primary | Fallback |
|---------|---------|----------|
| Hosting | Vercel | Cloudflare Pages |
| Database | Supabase | Neon / Railway |
| Auth | Supabase Auth | Clerk / Auth.js |
| AI Primary | Gemini 2.0 Flash | Gemini 1.5 Flash |
| AI Emergency | Groq | Ollama (self-hosted) |
| Video | Daily.co | Jitsi Meet |
| Redis | Upstash | In-memory LRU |

> **Golden Rule:** Every service has a fallback. No single point of failure.
