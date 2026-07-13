# Deployment Guide — MedConnect

> Step-by-step guide to deploy MedConnect on Vercel + Neon PostgreSQL.

---

## Table of Contents

- [Prerequisites](#prerequisites)
- [Local Development Setup](#local-development-setup)
- [Production Deployment](#production-deployment)
- [Environment Variables Reference](#environment-variables-reference)
- [Database Setup](#database-setup)
- [Third-Party Services Setup](#third-party-services-setup)

---

## Prerequisites

| Tool | Version | Install |
|------|---------|---------|
| Node.js | 18+ | [nodejs.org](https://nodejs.org) |
| npm | 9+ | Included with Node.js |
| Git | Latest | [git-scm.com](https://git-scm.com) |

### Required Accounts

| Service | Sign Up | Purpose | Cost |
|---------|---------|---------|------|
| [Neon](https://neon.tech) | GitHub/Google | PostgreSQL database | Free |
| [Vercel](https://vercel.com) | GitHub | Hosting | Free |
| [Google AI Studio](https://aistudio.google.com) | Google account | Gemini API key | Free |
| [100ms.live](https://www.100ms.live) | Email | Video consultations | Free (10K mins/mo) |
| [Razorpay](https://razorpay.com) | Email + business | Payments | Free (2% per transaction) |

---

## Local Development Setup

### 1. Clone & Install

```bash
git clone https://github.com/ghoshsurya/MedConnect.git
cd MedConnect

# Install dependencies (--legacy-peer-deps resolves peer conflicts)
npm install --legacy-peer-deps
```

### 2. Configure Environment

```bash
cp .env.example .env
```

Edit `.env` with your credentials (see [Environment Variables Reference](#environment-variables-reference)).

**Minimum for local dev (no payments/video):**
```env
DATABASE_URL="postgresql://..."        # Neon pooled URL
DIRECT_URL="postgresql://..."          # Neon direct URL
NEXTAUTH_SECRET="your-random-secret"
NEXTAUTH_URL="http://localhost:3000"
GOOGLE_AI_API_KEY="your-gemini-key"
```

### 3. Set Up Database

```bash
# Generate Prisma client
npx prisma generate

# Push schema to Neon (creates all tables)
npx prisma db push

# (Optional) Seed sample data
npm run db:seed
```

### 4. Start Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 5. Open Prisma Studio (Optional)

```bash
npm run db:studio
# → http://localhost:5555
```

---

## Production Deployment

### Deploy to Vercel

**Option A: GitHub Integration (Recommended)**

1. Push your code to GitHub
2. Go to [vercel.com/new](https://vercel.com/new)
3. Import your GitHub repository
4. Add all environment variables (see below)
5. Click **Deploy**

**Option B: Vercel CLI**

```bash
npm install -g vercel
vercel login
vercel --prod
```

### Post-Deployment

After first deployment, run database migrations:

```bash
# Using Vercel CLI (runs in production environment)
vercel env pull .env.production
npx prisma migrate deploy
```

Or from your local machine with `DIRECT_URL` set:
```bash
DATABASE_URL="direct_connection_string" npx prisma migrate deploy
```

---

## Environment Variables Reference

### Required — Core

| Variable | Description | Where to Get |
|----------|-------------|--------------|
| `DATABASE_URL` | Neon pooled connection string | Neon dashboard → Connection Details → Pooled |
| `DIRECT_URL` | Neon direct connection string | Neon dashboard → Connection Details → Direct |
| `NEXTAUTH_SECRET` | Random 32-char string for JWT signing | `openssl rand -base64 32` |
| `NEXTAUTH_URL` | Base URL | `http://localhost:3000` (dev) or your Vercel URL (prod) |
| `GOOGLE_AI_API_KEY` | Gemini API key | [aistudio.google.com](https://aistudio.google.com) → API keys |

### Required — Payments

| Variable | Description | Where to Get |
|----------|-------------|--------------|
| `RAZORPAY_KEY_ID` | Razorpay test/live key ID | Razorpay Dashboard → API Keys |
| `RAZORPAY_KEY_SECRET` | Razorpay secret (server-side only) | Razorpay Dashboard → API Keys |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | Same as `RAZORPAY_KEY_ID` | (public, safe for client) |

### Required — Video Consultations

| Variable | Description | Where to Get |
|----------|-------------|--------------|
| `HMS_ACCESS_KEY` | 100ms.live access key | 100ms Dashboard → Developer → App credentials |
| `HMS_SECRET` | 100ms.live secret | Same as above |
| `HMS_TEMPLATE_ID` | Room template ID | 100ms Dashboard → Templates |

### Optional

| Variable | Description | Default |
|----------|-------------|---------|
| `GROQ_API_KEY` | Groq fallback AI (not active) | — |
| `UPSTASH_REDIS_URL` | Redis cache for AI responses | — (no caching without this) |
| `UPSTASH_REDIS_TOKEN` | Upstash token | — |

---

## Database Setup

### Neon PostgreSQL

1. Sign up at [neon.tech](https://neon.tech)
2. Create a new project (select region closest to your users)
3. Under **Connection Details**, copy:
   - **Pooled connection string** → `DATABASE_URL`
   - **Direct connection string** → `DIRECT_URL`
4. Enable pgvector extension (for doctor embeddings):
   ```sql
   CREATE EXTENSION IF NOT EXISTS vector;
   ```
   Run this in the Neon SQL editor.

### Schema Sync

```bash
# Development (no migration files)
npx prisma db push

# Production (generates migration files — recommended for production)
npx prisma migrate deploy
```

---

## Third-Party Services Setup

### Google Gemini

1. Go to [aistudio.google.com](https://aistudio.google.com)
2. Click **Get API key** → Create API key
3. Copy to `GOOGLE_AI_API_KEY`
4. Free tier: 15 RPM, 1,500 RPD — sufficient for development and moderate production load

### Razorpay

1. Sign up at [razorpay.com](https://razorpay.com) (business required for live keys)
2. Go to **Settings → API Keys**
3. Generate test key pair for development
4. Copy `Key ID` to `RAZORPAY_KEY_ID` and `NEXT_PUBLIC_RAZORPAY_KEY_ID`
5. Copy `Key Secret` to `RAZORPAY_KEY_SECRET`

> **Test mode:** Razorpay test cards work without real money. Use card `4111 1111 1111 1111` with any future date and CVV.

### 100ms.live (Video)

1. Sign up at [100ms.live](https://www.100ms.live)
2. Create a new app
3. Under **Rooms**, create a template with two roles: `host` and `guest`
4. Go to **Developer** → copy `Access Key` and `Secret`
5. Copy your **Template ID** from the template settings

### Local Health Vault Storage

Health documents are stored locally in `public/uploads/`. No additional setup needed. Files are served statically by Next.js.

> **Production Note:** For Vercel deployments, `public/uploads/` is ephemeral (resets on redeploy). For persistent storage, migrate to cloud storage:
> - **Vercel Blob** — Native Vercel integration, simple setup
> - **Supabase Storage** — S3-compatible, 1GB free tier
> - **AWS S3** — Enterprise-grade, pay-per-use

---

## CI/CD — GitHub Actions

A basic CI workflow is included in `.github/workflows/`:

```yaml
# .github/workflows/ci.yml
name: CI
on: [push, pull_request]
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '18' }
      - run: npm install --legacy-peer-deps
      - run: npm run type-check
      - run: npm run lint
      - run: npx prisma validate
```

---

## Rollback Strategy

| Issue | Action |
|-------|--------|
| Bad deployment | Vercel → Deployments → Re-deploy previous |
| Bad schema migration | Restore Neon point-in-time backup |
| Payment bug | Disable payment route, redirect to contact |
| AI outage | Symptom analysis returns graceful error; site still functional |
