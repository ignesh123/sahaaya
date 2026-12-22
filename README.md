# 🌿 SAAHAYAA — Elderly Care Platform

**SAAHAYAA** is a modern, accessible elderly-care platform that helps senior citizens live
independently, safely and comfortably — connecting them with family members and caregivers
through medication reminders, emergency SOS, health tracking, appointments, daily wellness
check-ins and everyday assistance requests.

Author: **Ignesh Sri Vacchav** — B.Tech CSE (AI), SRM Ramapuram, Chennai.

## Demo screenshots

Labelled demo screens based on the actual UI/design (fictional data):

| Login | Elder dashboard / My Day |
|---|---|
| ![Login demo screen](docs/screenshots/login.png) | ![Elder dashboard demo screen](docs/screenshots/elder-dashboard.png) |

| Caregiver dashboard | Medications |
|---|---|
| ![Caregiver dashboard demo screen](docs/screenshots/caregiver-dashboard.png) | ![Medications demo screen](docs/screenshots/medications.png) |

![Emergency SOS demo screen](docs/screenshots/sos.png)

## Try it

```bash
npm install
npm run dev        # http://localhost:5173
```

One-tap demo accounts on the login screen (fictional data), or log in manually:

| Role | Email | Password |
|---|---|---|
| Senior citizen | `kamala@demo.saahayaa.in` | `demo1234` |
| Family / caregiver | `ananya@demo.saahayaa.in` | `demo1234` |

## Design system (2026 redesign)

Premium elderly-care + family connectivity: deep olive, warm ivory, soft sage and muted terracotta; serif display type with Inter-like sans body, generous whitespace, Lucide icons, subtle shadows, large touch targets. Elder home leads with greeting, today's status, next medicine, **My Day** timeline, check-in, appointments and family shortcuts; caregiver home is distinct (latest check-in, pending help, adherence rhythm, wellbeing updates, emergency readiness). Voice-first commands (Web Speech + typed fallback) navigate and can mark a medicine taken. Accessibility: text scaling (standard/large/extra-large), higher contrast, reduced-motion, focus rings, ARIA labels. New real accounts start empty; seeded data exists only in labelled demo accounts.

## Features

- **Authentication & roles** — login, registration with role selection (Senior citizen /
  Family-caregiver), profile creation, logout, password-recovery flow. Separate dashboards
  and permissions per role.
- **Elderly dashboard** — personalised greeting with live date/time, medicine-adherence
  ring, daily wellness check-in, family call shortcuts, prominent SOS.
- **Caregiver dashboard** — linked elder's check-in status, medicines due, latest BP,
  upcoming appointments, pending assistance requests, sharing permissions.
- **Emergency SOS** — large accessible button (always visible), confirmation, 5-second
  cancellable countdown, geolocation with permission, direct `tel:` calling (contacts + 112),
  alert history. **An alert is never shown as delivered without backend confirmation.**
- **Medications** — add/edit/delete, dosage, reminder time, daily/weekly schedules,
  taken/skipped/undo, stock & refill warnings, 7-day adherence chart, history.
- **Health** — blood pressure, blood sugar, weight records with trend chart, doctor info,
  medical history, record history. No diagnosis or medical claims.
- **Family connection** — trusted contacts CRUD, caregiver invitations, one-tap call/message,
  per-person permission toggles (health / medications / emergency contact).
- **Appointments** — doctor, hospital, date/time, reason, notes, complete/cancel, history.
- **Daily wellness check-in** — feeling, eaten, assistance needed; saved with history.
- **Assistance requests** — groceries, household help, medical visits, healthcare services,
  general support, with status tracking (pending → accepted → in-progress → completed).
- **Notifications** — medication, appointment, caregiver, request and SOS updates.
- **Companion** — chat with quick prompts and Web Speech voice input; answers from your
  actual medicines/appointments/contacts; medical questions deflect to doctor/family.
- **Accessibility** — large type and touch targets (≥48px), high-contrast forest/cream
  palette, focus rings, ARIA labels/live regions, reduced-motion, larger-text mode,
  bottom navigation (Home · Health · Family · Assistance · Profile) + desktop sidebar.

## Tech stack & architecture

- **React 18 + TypeScript + Vite**, **Tailwind CSS**, **Lucide** icons
- **Supabase-ready**: client in `src/lib/supabase.ts`, full Postgres schema with
  **row-level security** in [`supabase/schema.sql`](supabase/schema.sql)

```
src/
  App.tsx            app shell · auth · elder & caregiver dashboards · profile
  pages.tsx          medications · health
  pages2.tsx         family · appointments · assistance · SOS · notifications · companion
  components/ui.tsx  Card · Btn · Modal · Field · Badge · Empty states
  lib/types.ts       domain types
  lib/store.tsx      state + seed demo data + toasts (localStorage persistence)
  lib/supabase.ts    backend adapter (Supabase or local demo)
supabase/schema.sql  tables + RLS policies
tests/               node:test logic tests
legacy/              previous vanilla-JS version, kept for reference
```

## Connecting the real backend (Supabase)

1. Create a project at [supabase.com](https://supabase.com).
2. Run [`supabase/schema.sql`](supabase/schema.sql) in the SQL editor.
3. Copy `.env.example` to `.env.local`, fill in project URL + anon key, restart `npm run dev`.

Real SOS delivery additionally needs a server function + SMS/push provider (e.g. Twilio/FCM);
the schema only marks an alert `sent` after provider confirmation.

## Security & privacy

- Supabase schema enables row-level security: elders own their records; caregivers get
  permission-scoped read access only (health / medications / emergency separately).
- Never commit `.env.local` or service-role keys. Only the public anon key belongs in
  `VITE_SUPABASE_ANON_KEY`; RLS is the security boundary.
- Health data is sensitive: no diagnosis, no medical claims, no selling/sharing data.
- Demo accounts contain fictional people/readings only; real registered accounts start empty.

## Testing

```bash
npm run typecheck
npm test
npm run build
```

## Honest limitations (demo mode)

Without Supabase keys the app runs fully on-device: accounts/data live in `localStorage`,
invite/recovery emails are not sent, SOS alerts are recorded locally and **not delivered**,
and the companion is rule-based local logic (no AI service called). All seed people,
readings and phone numbers are fictional. Not a medical device.

## Scripts

```bash
npm run dev         # development server
npm run build       # typecheck + production build → dist/
npm run preview     # preview production build
npm run typecheck   # TypeScript only
npm test            # logic tests
```

## Roadmap

- [ ] Wire Supabase Auth + data sync through the adapter
- [ ] Push/SMS medication reminders and real SOS delivery
- [ ] Hindi/Tamil support and voice-first navigation
- [ ] Pharmacy refill ordering, teleconsultation links
- [ ] PWA install + offline mode

## License

MIT — see [LICENSE](LICENSE).
