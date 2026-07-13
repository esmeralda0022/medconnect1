# Contributing — MedConnect

> How to set up the development environment, coding standards, and PR process.

---

## Table of Contents

- [Development Setup](#development-setup)
- [Coding Standards](#coding-standards)
- [Git Workflow](#git-workflow)
- [Testing Requirements](#testing-requirements)
- [PR Checklist](#pr-checklist)

---

## Development Setup

### Prerequisites

- **Node.js 18+** and **npm 9+**
- **Git** — [git-scm.com](https://git-scm.com)
- A **Neon** account (free) for your own database instance
- A **Google AI Studio** key for Gemini

### Steps

```bash
# 1. Fork the repository on GitHub
# 2. Clone your fork
git clone https://github.com/<your-username>/MedConnect.git
cd MedConnect

# 3. Install dependencies
npm install --legacy-peer-deps

# 4. Copy and configure environment
cp .env.example .env
# Fill in DATABASE_URL, DIRECT_URL, NEXTAUTH_SECRET, NEXTAUTH_URL, GOOGLE_AI_API_KEY

# 5. Set up database
npx prisma generate
npx prisma db push
npm run db:seed   # Optional: adds sample doctors, patients, appointments

# 6. Start dev server
npm run dev
```

### VS Code Setup (Recommended)

Install these extensions:
- **Prisma** — schema syntax highlighting + formatting
- **Tailwind CSS IntelliSense** — class suggestions
- **ESLint** — real-time linting
- **TypeScript** — type checking

---

## Coding Standards

### General Rules

1. **TypeScript everywhere** — No implicit `any`. Use interfaces/types for all data shapes.
2. **Server Components by default** — Only add `"use client"` when you need:
   - `useState`, `useEffect`, `useRef`
   - Event handlers (`onClick`, `onChange`, `onSubmit`)
   - Browser APIs
3. **Use `<Link>` for navigation** — Never use `<a>` for internal routes. Always use Next.js `<Link>` from `next/link`.
4. **`public/uploads/` for file storage** — Health Vault documents go to `public/uploads/{userId}/`.

### Component Rules

```typescript
// ✅ CORRECT — Client component with "use client"
'use client';
import { useState } from 'react';

export default function BookingModal() {
  const [isOpen, setIsOpen] = useState(false);
  return <button onClick={() => setIsOpen(true)}>Book</button>;
}

// ❌ WRONG — Event handler in Server Component
export default function BookingButton() {
  // This will crash at runtime
  return <button onClick={() => {}}>Book</button>;
}
```

```typescript
// ✅ CORRECT — Navigation with Link
import Link from 'next/link';
<Link href="/dashboard/patient">My Dashboard</Link>

// ❌ WRONG — <a> tag for internal navigation
<a href="/dashboard/patient">My Dashboard</a>
```

### API Route Rules

- Always call `getServerSession(authOptions)` at the start of protected routes
- Return errors with consistent format: `return NextResponse.json({ error: "message" }, { status: 4xx })`
- Use Zod for input validation before touching the database

```typescript
// ✅ Standard API route pattern
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const schema = z.object({ /* ... */ });

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  
  const body = await request.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.message }, { status: 400 });

  const result = await prisma.model.create({ data: parsed.data });
  return NextResponse.json(result, { status: 201 });
}
```

### Design Rules

- **Dark mode first** — The app defaults to dark mode. All new components must work in dark mode.
- **No purple/violet** — Use the established cyan/blue (`#29a3f5`, `--primary`) color palette.
- **Glassmorphism for cards** — Use `bg-white/5 backdrop-blur border border-white/10` pattern.
- **Framer Motion** for enter animations on new components.
- **No hardcoded colors** — Use CSS variables or Tailwind's `dark:` prefix.

### Database Rules

- **Never use raw SQL** in application code — use Prisma queries
- Always update `npx prisma generate` after schema changes
- Do not modify enums without a migration plan (adding/removing enum values requires careful handling)

---

## Git Workflow

### Branch Naming

```
feature/health-vault-ui
bugfix/meeting-null-session
chore/update-dependencies
docs/api-reference-update
```

### Commit Messages

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: add DocumentUploadModal to Health Vault
fix: null check on session in MeetingPage
docs: update api-reference with hms/token endpoint
chore: upgrade next to 15.2.4
style: fix dark mode card border in DoctorCard
```

### PR Process

1. Create a branch from `main`
2. Make your changes
3. Run checks locally (see [Testing Requirements](#testing-requirements))
4. Open a PR with a clear description
5. Link any related issues
6. Wait for review

---

## Testing Requirements

### Before Submitting a PR

```bash
# Type check — must pass with 0 errors
npm run type-check

# Linting — must pass
npm run lint

# Unit tests
npx vitest run

# E2E tests (requires dev server running on :3000)
npx playwright test
```

### Unit Tests (`__tests__/`)

Located in `__tests__/`. Run with **Vitest**.

Test coverage required for:
- API route handlers (mock Prisma client)
- Utility functions (`src/lib/`)
- Zod schemas

```typescript
// Example: __tests__/api/payments.test.ts
import { describe, it, expect, vi } from 'vitest';
import { POST } from '@/app/api/payments/verify/route';

describe('POST /api/payments/verify', () => {
  it('should reject invalid HMAC signature', async () => {
    // ...
  });
});
```

### E2E Tests (`e2e/`)

Located in `e2e/`. Run with **Playwright**.

Critical workflows covered:
- `patient-workflow.spec.ts` — Register → Find Doctor → Book → Join Video
- `doctor-workflow.spec.ts` — Login → View Appointments → Create Clinical Note
- `hospital-workflow.spec.ts` — Login → View Dashboard → Manage Doctors

---

## PR Checklist

Before marking your PR as ready for review:

- [ ] `npm run type-check` passes (0 TypeScript errors)
- [ ] `npm run lint` passes
- [ ] New UI components use `"use client"` only when needed
- [ ] Internal navigation uses `<Link>` not `<a>`
- [ ] New API routes have session checks and Zod validation
- [ ] New schema changes include `npx prisma db push` instructions in PR
- [ ] Health document uploads use `public/uploads/` path
- [ ] Dark mode works for all new UI
- [ ] No purple/violet colors used
- [ ] Tests added for new functionality
- [ ] `docs/` updated if behavior changed

---

## File Organization

```
src/app/api/           → One folder per resource group
src/app/(pages)/       → Page components (Server Components by default)
src/components/        → Reusable UI components
  ├── ai/              → AIChatButton, FloatingChat
  ├── booking/         → BookingModal, SlotPicker  
  ├── consultation/    → VideoRoom, EncounterForm
  ├── dashboard/       → Role-specific dashboards
  ├── doctor/          → DoctorCard, DoctorProfile
  └── health-vault/    → DocumentUploadModal, DocumentList
src/lib/               → Shared utilities (prisma, auth, embeddings)
```
