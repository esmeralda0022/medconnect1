# ADR-003: Cal.com Fork as Booking Engine

## Status
**Accepted** — 2025-03-29

## Context

MedConnect needs a robust appointment booking engine supporting:
- Recurring time slots
- Buffer time between appointments
- Calendar synchronization
- Timezone handling
- Real-time availability updates
- Double-booking prevention

Building this from scratch is 3–6 months of work. Cal.com (AGPL-3.0, 25K+ GitHub stars) provides a battle-tested booking engine.

## Decision

**Fork Cal.com** and strip it to the core booking engine. Remove Cal.com's auth, billing, teams, and UI. Keep slot management, calendar logic, and booking engine.

## Rationale

| Approach | Dev Time | Reliability | Maintenance |
|----------|----------|-------------|-------------|
| Build from scratch | 3-6 months | Unproven | High |
| Use Cal.com embed | 1 week | High | Low (vendor) |
| **Fork Cal.com** | 2-3 weeks | Battle-tested | Moderate |

### What We Keep

- ✅ Slot management (create, update, delete, recurring)
- ✅ Buffer time logic (gap between appointments)
- ✅ Availability engine (day-of-week rules)
- ✅ Booking conflict detection

### What We Remove

- ❌ Cal.com authentication (replaced by Supabase Auth)
- ❌ Cal.com billing / Stripe (replaced by Razorpay)
- ❌ Cal.com teams / org features
- ❌ Cal.com UI (replaced by our shadcn/ui components)
- ❌ Cal.com event types complexity

## Consequences

### Positive
- Production-grade booking logic from day 1
- Handles edge cases (timezone, DST, recurring patterns)
- Open-source — full control, no vendor lock-in
- Community-maintained codebase

### Negative
- AGPL-3.0 license — **must keep fork open-source**
- Large codebase to understand and strip down
- Need to sync upstream security patches periodically
- Proprietary features must be in a separate service layer

### AGPL Compliance
- Fork remains open-source on GitHub
- Proprietary MedConnect features (AI, WhatsApp, payments) built as separate service layer on top
- Clear boundary: Cal.com fork = booking engine, MedConnect = everything else
