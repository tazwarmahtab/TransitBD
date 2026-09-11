# TransitBD — One-stop transit for Bangladesh

Bus, train, launch + ride-share in one app: plan a trip, track vehicles live,
and top up a single digital transit card with **bKash / Nagad / Stripe**.

> `client/` = full-stack app UI (React + TS) · `server/` = Express + drizzle API ·
> `shared/` = schema & types · `src/` + `public/` = clean Vite frontend · `migrations/` = SQL

## Why it exists
Commuters in Dhaka juggle 4–5 apps to plan, ride, and pay. TransitBD collapses
that into one flow: **Plan → Track → Pay → Ride**, in Bangla or English,
online or with offline fallbacks.

## User journeys (see `docs/transitbd4-user-story-map.md`)
1. **Onboard** — phone/email signup, language choice, onboarding tour
2. **Plan a trip** — origin → destination across bus / metro / train / CNG,
   with fare + ETA comparison and saved routes
3. **Track live** — vehicle map, ETA updates, proximity notifications
4. **Pay & top up** — digital transit card, bKash/Nagad top-up, QR/NFC ride
   payment, low-balance alerts, split payments for groups
5. **Ride** — in-ride mode, stop list, trip summary, ratings
6. **Operate** — operator dashboard + admin (routes, schedules, vehicles, users)

## Payments
- `server/services/bkash-service.ts` — bKash tokenized checkout (sandbox-first,
  all creds via `BKASH_*` env, never hardcoded)
- `server/services/stripe-service.ts` — Stripe PaymentIntents for card top-ups
- `server/services/payment.ts` — generic mobile-money interface (bKash/Nagad)
- `client/src/components/BkashPayment.tsx` — checkout UI
- `server/routes/payments.ts` + `server/routes/payment.ts` — API + webhooks

## Quickstart
```bash
cp .env.example .env   # fill in DATABASE_URL, BKASH_*, STRIPE_SECRET_KEY
npm install
npm run db:push        # drizzle → sqlite/postgres
npm run dev            # client (vite :3000) + server (:5000)
npm run build && npm start
```

## Structure
| Path | From | Notes |
|---|---|---|
| `client/` | TransitBDapp-2 | full app UI incl. bKash components |
| `server/` | TransitBDapp-2 | API, auth, payments, vehicle tracking, AI |
| `shared/` | TransitBDapp-2 | drizzle schema, auth/payment types |
| `migrations/` | TransitBDapp-2 | SQL migrations |
| `src/`, `public/` | transitbd4 | clean Vite frontend (user-story flows) |
| `Figmadesigncode/` | transitbd4 | Figma-export reference (incl. `unzipped/`) |
| `docs/transitbd4-user-story-map.md` | transitbd4 README | sprint-ready story map |

Left behind on purpose: Replit/Docker scaffolding, `dev.db`, logs, cookies,
`attached_assets/` prompt dumps — donors stay archived, this repo is the product.
No secrets are committed; keys rotated 2026-09-11, placeholders only.
