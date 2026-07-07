# Outreach Connector

A full-stack Next.js app that connects and coordinates outreach stakeholders:

- **Facilitators** (an individual, church, or group) create **locations** and **programs**.
- **Individuals** (singers, instrumentalists, speakers, volunteers) and **bands** discover programs and register to serve.
- Everyone shares one **schedule/calendar**, and facilitators confirm or decline registrations.

The app acts as an integration and scheduling/planning hub for all stakeholders.

## Tech stack

- [Next.js 16](https://nextjs.org/) (App Router, **JavaScript**) with React Server Components and Server Actions
- [Tailwind CSS v4](https://tailwindcss.com/) for styling
- [Prisma 6](https://www.prisma.io/) + **PostgreSQL** (Neon free tier for production; see [Deploy for free](#deploy-for-free-vercel--neon))
- Lightweight custom auth: `bcryptjs` for password hashing + signed JWT session cookies via [`jose`](https://github.com/panva/jose) (edge-safe, used by `proxy.js` for route protection)

## Getting started

1. Copy [`.env.example`](.env.example) to `.env` and fill in your Neon connection strings (free at [neon.tech](https://neon.tech)).
2. Install and run:

```bash
npm install
npx prisma db push       # create tables in Postgres
npm run db:seed          # load demo data (optional)
npm run dev              # start the dev server
```

Then open [http://localhost:3000](http://localhost:3000).

### Environment variables

See [`.env.example`](.env.example):

```
DATABASE_URL=postgresql://...-pooler...?sslmode=require        # Neon pooled (app queries)
POSTGRES_URL_NON_POOLING=postgresql://...direct...?sslmode=require  # Neon direct (db push)
AUTH_SECRET=your-long-random-secret
APP_URL=http://localhost:3000
```

Change `AUTH_SECRET` to a long random value before deploying.

## Demo accounts

After seeding, log in with any of these (password: `password123`):

| Email                  | Role        | Notes                          |
| ---------------------- | ----------- | ------------------------------ |
| facilitator@demo.com   | Facilitator | Church, owns locations/programs |
| singer@demo.com        | Individual  | Singer / Speaker               |
| volunteer@demo.com     | Individual  | Volunteer / Instrumentalist    |
| band@demo.com          | Band        | 5-piece worship band           |

## Project structure

```
app/
  actions/           Server actions (auth, locations, programs, registrations)
  calendar/          Month + agenda views, Google Calendar subscription
  api/calendar/[token]  Private iCal feed for Google/Apple Calendar sync
  dashboard/         Role-based dashboard (facilitator vs participant)
  locations/         Facilitator location management
  programs/          Browse, detail + register, and create programs
  login, register/   Auth pages
components/           Reusable UI (Navbar, forms, cards, badges)
lib/                 prisma client, auth/session helpers, constants, formatters
prisma/              schema.prisma + seed.js
proxy.js             Protects /dashboard, /calendar, /locations, /programs/new, /profile
```

## Key flows

1. A facilitator adds a **location**, then schedules a **program** (date/time, capacity, roles needed).
2. Individuals and bands **browse** programs (filterable by role) and **register** for a role.
3. The facilitator **confirms or declines** each request from their dashboard.
4. Everyone views their **calendar** (month grid or agenda list), which flags overlapping commitments.

## Calendar & Google Calendar

- **Month view** — interactive grid with prev/next navigation; click a day to see its events.
- **Agenda view** — upcoming events grouped by date (original list view).
- **Google Calendar subscribe** — on `/calendar`, click **Subscribe in Google Calendar** to sync your full schedule automatically via a private iCal feed.
- **Add single events** — each event has an **Add to Google Calendar** link.
- **Private feed URL** — `/api/calendar/{your-token}` (token shown on the calendar page; regenerate if leaked).

Set `APP_URL` in `.env` to your public URL in production so feed and event links resolve correctly.

## Deploy for free (Vercel + Neon)

Both services offer free tiers with no credit card required.

| Service | Role | Free tier |
|---------|------|-----------|
| [Neon](https://neon.tech) | PostgreSQL database | ~0.5 GB storage |
| [Vercel](https://vercel.com) | Next.js hosting | Hobby plan |

### 1. Create a Neon database

1. Sign up at [neon.tech](https://neon.tech) and create a project (e.g. `outreach-connector`).
2. Copy **two** connection strings from the dashboard:
   - **Pooled** (host contains `-pooler`) → `DATABASE_URL`
   - **Direct** → `POSTGRES_URL_NON_POOLING`
3. Append `?sslmode=require` if not already present.

### 2. Push to GitHub

```bash
git add .
git commit -m "Prepare for Vercel + Neon deployment"
git remote add origin https://github.com/YOUR_USER/outreach-connector.git
git push -u origin main
```

### 3. Deploy on Vercel

1. Sign up at [vercel.com](https://vercel.com) → **Add New Project** → import your GitHub repo.
2. Set **Environment Variables** for Production:

| Variable | Value |
|----------|-------|
| `DATABASE_URL` | Neon pooled connection string |
| `POSTGRES_URL_NON_POOLING` | Neon direct connection string |
| `AUTH_SECRET` | Random 32+ char string |
| `APP_URL` | `https://YOUR-PROJECT.vercel.app` |

Or provision Neon from the CLI (after accepting marketplace terms in the browser):

```bash
vercel integration add neon --plan free_v3 --name outreach-connector-db -e production -e preview
vercel env pull
```

3. Deploy. The build runs `prisma db push` (creates tables) then `next build`.

### 4. Seed production (optional)

From your machine, with Neon URLs in the environment:

```bash
npm run db:seed
```

Skip this if you do not want demo accounts (`password123`) in production.

### 5. Verify

- Register or log in on your live URL
- Open `/calendar` and confirm Google Calendar subscribe links use your `APP_URL`
- Open `/api/calendar/{token}` and confirm it returns `.ics` content

## Useful scripts

- `npm run dev` – start the dev server
- `npm run build` / `npm start` – production build & serve
- `npm run db:seed` – reseed demo data
- `npm run db:reset` – wipe and reseed the database
- `npm run db:studio` – open Prisma Studio to inspect data

## Notes

The plan specified Auth.js/NextAuth for credentials auth. To keep the app fully self-contained and reliable on Next.js 16 / React 19 without external-service or version friction, this implementation uses an equivalent lightweight custom credentials + JWT-cookie auth (`lib/auth.js`, `lib/session.js`). It provides the same behavior: hashed passwords, role-based sessions, and proxy route protection.
