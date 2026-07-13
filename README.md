# 🩺 MedConnect — AI-Powered Doctor Discovery & Healthcare Management Platform

> MCA Final Year Major Project — Full-stack healthcare platform with AI triage, role-based dashboards, Neon PostgreSQL, and dark/light mode.

---

## 🚀 Live Demo
**Local:** http://localhost:3000  
**Stack:** Next.js 15 · TypeScript · Neon PostgreSQL · Prisma · Groq AI · JWT Auth

---

## 📋 Prerequisites

Make sure you have these installed:
- **Node.js** v18 or higher — https://nodejs.org
- **npm** v9 or higher (comes with Node.js)
- **Git** — https://git-scm.com

---

## ⚡ Quick Setup (5 minutes)

### 1. Clone the repository
```bash
git clone https://github.com/uttamrajgvp/MedConnect.git
cd MedConnect
```

### 2. Install dependencies
```bash
npm install --legacy-peer-deps
```

### 3. Set up environment variables
```bash
cp .env.example .env
```
Then fill in `.env` with your keys (see **Environment Variables** section below).

### 4. Push database schema to Neon
```bash
npx prisma generate
npx prisma db push
```

### 5. Seed the database with sample data
```bash
npm run db:seed
```
This creates 3 hospitals, 10 doctors, 5 patients, 700 slots, 8 appointments, medical records, and reviews.

### 6. Start the development server
```bash
npm run dev
```

Open **http://localhost:3000** 🎉

---

## 🔑 Environment Variables

Create a `.env` file in the root with these values:

```env
# ─── Database (Neon PostgreSQL) ─────────────────────────────────────
DATABASE_URL="postgresql://user:password@ep-xxx.neon.tech/neondb?sslmode=require"
DIRECT_URL="postgresql://user:password@ep-xxx.neon.tech/neondb?sslmode=require"

# ─── AI — Groq (Primary — Free) ─────────────────────────────────────
# Get free key: https://console.groq.com
GROQ_API_KEY="gsk_..."

# ─── AI — Google Gemini (Fallback — Optional) ───────────────────────
# Get free key: https://aistudio.google.com/app/apikey
GOOGLE_GENERATIVE_AI_API_KEY="AIzaSy..."

# ─── Cache — Upstash Redis (Optional) ───────────────────────────────
# Get free instance: https://upstash.com
UPSTASH_REDIS_REST_URL="https://..."
UPSTASH_REDIS_REST_TOKEN="..."

# ─── Payments — Razorpay (Optional) ─────────────────────────────────
RAZORPAY_KEY_ID="rzp_test_..."
RAZORPAY_KEY_SECRET="..."

# ─── JWT Auth ────────────────────────────────────────────────────────
JWT_SECRET="your-random-secret-min-32-chars"

# ─── App ─────────────────────────────────────────────────────────────
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NODE_ENV="development"
```

### Getting your Neon Database URL
1. Go to **https://neon.tech** → create free account
2. Create new project → name it `MedConnect`
3. Go to **Dashboard → Connection Details**
4. Copy the **Connection string** → paste as `DATABASE_URL` and `DIRECT_URL`

### Getting your Groq API Key (Free — Required for AI)
1. Go to **https://console.groq.com**
2. Sign up → API Keys → Create API Key
3. Copy key starting with `gsk_...`

---

## 🗄️ Database Commands

```bash
npm run db:generate   # Generate Prisma client
npm run db:push       # Push schema to database
npm run db:seed       # Seed with sample data
npm run db:studio     # Open Prisma Studio (visual DB browser)
npm run db:reset      # Wipe and reset database
```

---

## 👥 User Roles & Test Accounts

After running `npm run db:seed`, these seeded accounts exist (no password — seed accounts):

| Role | Email |
|---|---|
| Doctor | priya.sharma@medconnect.dev |
| Doctor | arjun.mehta@medconnect.dev |
| Patient | rohan.verma@patient.dev |
| Hospital | apollo.hospitals@hospital.dev |

To create your own accounts, go to:
- **http://localhost:3000/register/patient** — Register as Patient
- **http://localhost:3000/register/doctor** — Register as Doctor  
- **http://localhost:3000/register/hospital** — Register as Hospital Admin

---

## 🏗️ Project Structure

```
MedConnect/
├── prisma/
│   ├── schema.prisma          # Database schema (9 models)
│   └── seed.ts                # Database seed script
├── src/
│   ├── app/
│   │   ├── api/               # 25+ REST API route handlers
│   │   │   ├── auth/          # register, login, logout, me
│   │   │   ├── appointments/  # booking, doctor, [id]
│   │   │   ├── doctors/       # search, profile, [id]
│   │   │   ├── records/       # create, patient, [id]
│   │   │   ├── ai/            # symptoms, chat
│   │   │   ├── analytics/     # doctor, patient/health
│   │   │   ├── prescriptions/ # upload, list
│   │   │   ├── doctor/        # patient management
│   │   │   └── hospital/      # stats
│   │   ├── dashboard/
│   │   │   ├── patient/       # dashboard, profile, vault, prescriptions
│   │   │   ├── doctor/        # dashboard, appointments, slots, patients, onboarding
│   │   │   └── hospital/      # dashboard
│   │   ├── login/             # landing + [role] pages
│   │   ├── register/          # landing + [role] pages
│   │   ├── doctors/           # browse + [id]
│   │   └── consultation/      # meeting, encounter
│   ├── components/
│   │   ├── auth/              # AuthForm, GoogleAuth, SocialAuth
│   │   ├── theme/             # ThemeProvider, ThemeToggle
│   │   ├── dashboard/         # PracticeAnalytics, HealthMetrics
│   │   ├── landing/           # HeroSearch, HowItWorks, LandingNav
│   │   ├── doctors/           # DoctorSearch, SlotManager, OnboardingForm
│   │   ├── booking/           # BookingModal, ReviewModal
│   │   └── chat/              # AIChatButton
│   ├── lib/
│   │   ├── auth.ts            # JWT, bcrypt, cookie helpers
│   │   ├── db.ts              # Prisma client singleton
│   │   ├── redis.ts           # Upstash Redis (with noop fallback)
│   │   └── theme.ts           # CSS variable references
│   └── middleware.ts          # JWT route protection
├── .env.example               # Environment variable template
├── next.config.ts
├── prisma/schema.prisma
└── package.json
```

---

## 🎨 Features

### Patient
- ✅ Register/Login with email & password
- ✅ AI symptom checker (text + voice)
- ✅ Browse and book doctors
- ✅ Health Vault — medical records timeline
- ✅ Upload prescriptions
- ✅ Health trend charts (BP, pulse, weight, temp)
- ✅ Profile management (blood group, allergies, history)

### Doctor  
- ✅ Register/Login as Doctor
- ✅ 3-step onboarding (credentials, expertise, practice)
- ✅ Slot management (create/delete availability)
- ✅ Appointment manager (filter, search, update status)
- ✅ Write encounter notes (vitals, diagnosis, medications)
- ✅ Patient management system
- ✅ Practice analytics (earnings, appointment charts)

### Hospital Admin
- ✅ Register/Login as Hospital
- ✅ Live stats (doctor count, appointments today)
- ✅ Facility information management

### Platform
- ✅ Dark / Light mode toggle (persists across pages)
- ✅ AI chat assistant (streaming, Groq powered)
- ✅ Role-based access control (7 tiers)
- ✅ JWT authentication (HTTP-only cookies)
- ✅ Double-booking prevention (atomic transactions)

---

## 🛠️ Tech Stack

| Category | Technology |
|---|---|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript |
| Database | Neon PostgreSQL (serverless) |
| ORM | Prisma v6 |
| Auth | JWT + bcrypt (custom, no Supabase) |
| AI Primary | Groq Llama 3.3 70B |
| AI Fallback | Google Gemini 2.0 Flash |
| AI SDK | Vercel AI SDK |
| Validation | Zod |
| Cache | Upstash Redis |
| Charts | Recharts |
| Animations | Framer Motion |
| Theme | next-themes + CSS variables |
| Styling | Tailwind CSS v4 |
| Deployment | Vercel |

---

## 🚀 Deploy to Vercel

1. Push code to GitHub
2. Go to **https://vercel.com** → Import project
3. Select your GitHub repo
4. Add all environment variables from `.env`
5. Click **Deploy**

---

## 📝 Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm run type-check   # TypeScript type check
npm run db:generate  # Generate Prisma client
npm run db:push      # Push schema to database
npm run db:seed      # Seed database with sample data
npm run db:studio    # Open Prisma Studio
npm run db:reset     # Reset database
```

---

## 🔒 Security Notes

- Never commit `.env` to git (already in `.gitignore`)
- Change `JWT_SECRET` to a strong random string in production
- Use separate Neon databases for dev and production
- Enable HTTPS in production (Vercel handles this automatically)

---

## 📄 License

MIT — Free to use for educational and personal projects.

---

Built with ❤️ for MCA Final Year Project · MedConnect Team
