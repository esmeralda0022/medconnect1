# Contributing to MedConnect

> Development setup, coding standards, PR process, and code review guidelines.

---

## Getting Started

### Prerequisites

- **Bun** 1.0+ (runtime & package manager)
- **Git** (version control)
- **VS Code** recommended (with extensions below)

### Recommended VS Code Extensions

- Prisma
- Tailwind CSS IntelliSense
- ESLint
- Pretty TypeScript Errors

### Setup

```bash
git clone https://github.com/your-org/medconnect.git
cd medconnect
bun install
cp .env.example .env
bun run db:generate
bun run db:push
bun run dev
```

---

## Coding Standards

### TypeScript

- Strict mode enabled
- No `any` types — use `unknown` and narrow
- Prefer interfaces over type aliases for objects
- Use Zod for runtime validation on all API inputs

### React / Next.js

- **Server Components** by default, `"use client"` only when needed
- Use `react-hook-form` + `zod` for forms
- Zustand for client state, TanStack Query for server state
- shadcn/ui components for UI primitives

### File Naming

| Type | Convention | Example |
|------|-----------|---------|
| Components | kebab-case | `doctor-dashboard.tsx` |
| API Routes | `route.ts` in folders | `api/doctors/route.ts` |
| Utils | kebab-case | `format-date.ts` |
| Types | kebab-case | `types.ts` |

### Commit Messages

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: add voice symptom input
fix: prevent double-booking race condition
docs: update API reference for reviews
refactor: extract AI cascade into separate module
chore: update dependencies
```

---

## Pull Request Process

1. **Branch** from `main`: `feat/your-feature` or `fix/your-bug`
2. **Implement** with tests
3. **Lint**: `bun run lint`
4. **PR** with description of changes
5. **Review**: At least 1 approval required
6. **Merge**: Squash and merge

### PR Template

```markdown
## What

Brief description of change.

## Why

Motivation and context.

## How

Implementation approach.

## Testing

How was this tested?

## Checklist

- [ ] Types are correct
- [ ] Lint passes
- [ ] API changes documented
- [ ] RLS policies updated (if DB change)
```

---

## Code Review Checklist

### Security
- [ ] No secrets in code
- [ ] Input validated with Zod
- [ ] RLS policies cover new tables/columns
- [ ] Rate limiting on new endpoints

### Performance
- [ ] Server Components used where possible
- [ ] No unnecessary client-side state
- [ ] Database queries use indexes
- [ ] AI responses cached appropriately

### Quality
- [ ] TypeScript strict — no `any`
- [ ] Error handling present
- [ ] Edge cases considered
- [ ] DRY — no duplicate logic

---

## Architecture Decisions

Major decisions require an ADR (Architecture Decision Record). See [adrs/](./adrs/) directory.

Create new ADR:
```markdown
# ADR-XXX: [Title]

## Status
Proposed / Accepted / Deprecated

## Context
Why are we making this decision?

## Decision
What did we decide?

## Consequences
What are the trade-offs?
```
