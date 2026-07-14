# The Newsroom — Enterprise News Publishing Platform

A production-oriented SaaS news publishing platform bridging field journalism (Reporters) with editorial governance (Super Admins) and a fast, SEO-optimized public site (Public Users). Built to the attached SRS (`srs.txt`) as the single source of truth.

## Tech Stack

**Frontend** — Next.js 16 (App Router) · TypeScript · Tailwind CSS v4 · shadcn/Base UI · React Hook Form + Zod · TanStack Query · Zustand · Tiptap · Socket.IO client

**Backend** — NestJS 11 · TypeScript · Prisma 7 (driver adapters) · PostgreSQL 16 · Redis 7 · BullMQ · Socket.IO · JWT (access + refresh, httpOnly cookies) · TOTP-based MFA (otplib)

**Infra** — Docker Compose (postgres, redis, backend, frontend, nginx reverse proxy) · Cloudinary (media storage)

## Architecture at a Glance

- **Clean Architecture / DDD-lite**: thin controllers → services (business logic) → repositories (Prisma access). No business logic in controllers.
- **RBAC**: `SUPER_ADMIN` / `NEWS_REPORTER`, enforced by a global guard chain (`ThrottlerGuard → SameOriginGuard → JwtAuthGuard → RolesGuard`), registered once in `AppModule` for deterministic order.
- **Standard API envelope**: every response is `{success, data}` or `{success:false, error:{code,message,timestamp,details}}` via a global `TransformInterceptor` + `GlobalExceptionFilter`.
- **Real-time**: a single Socket.IO server hosts two gateways — `MessagingGateway` (reporter↔admin chat) and `NotificationsGateway` (per-user notification push) — sharing a `SocketAuthService` for cookie-JWT handshake auth.
- **Public site**: Next.js Server Components fetch through the backend's `/public/*` REST endpoints with `next: { revalidate, tags }` data-cache options (ISR at the data layer). The `(public)` route group and `sitemap.ts` are `force-dynamic` (the frontend's Docker build stage can't reach the backend, so nothing there is attempted at build time) — freshness comes from the fetch-level cache, not route-level static generation. Publishing an article calls the frontend's `/api/revalidate` webhook for immediate cache invalidation instead of waiting out the time-based window.

## Repository Layout

```
backend/    NestJS API — feature modules under src/modules/*
frontend/   Next.js app — (auth)/(public)/admin/reporter route groups
nginx/      Reverse proxy config (canonical entry point, port 8080)
srs.txt     Source-of-truth requirements spec
docker-compose.yml
```

## Getting Started (Docker — recommended)

Prerequisites: Docker Desktop.

1. Copy env templates and fill in real values (see [Environment Variables](#environment-variables)):
   ```
   cp backend/.env.example backend/.env
   cp frontend/.env.example frontend/.env.local   # optional locally; Docker Compose injects its own
   ```
   At minimum, set `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` in `backend/.env` (media upload won't work without a real Cloudinary account) and generate real values for `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` / `REVALIDATE_SECRET` (e.g. `openssl rand -hex 32`).

2. Bring the stack up:
   ```
   docker compose up -d --build
   ```
   This starts `postgres`, `redis`, `backend` (port 4000), `frontend` (port 3001), and `nginx` (port 8080 — **the canonical entry point**, use this URL not the individual service ports).

3. Run migrations and seed the bootstrap Super Admin:
   ```
   docker compose exec backend npx prisma migrate deploy
   docker compose exec backend npx prisma db seed
   ```
   This creates one Super Admin using `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` from `backend/.env`. On first login it must set a real password and enroll TOTP MFA (mandatory for `SUPER_ADMIN`). Reporter accounts are provisioned afterward from the Admin UI (`/admin/reporters`) — there is no reporter seed.

4. Visit **http://localhost:8080**.

All three app containers have Docker `HEALTHCHECK`s, and `docker-compose.yml` wires `depends_on: condition: service_healthy` through the whole chain (postgres/redis → backend → frontend → nginx), so `docker compose up -d` brings everything up in the right order on its own. nginx also resolves backend/frontend dynamically at request time (via Docker's embedded DNS resolver) rather than caching their IPs once at startup, so redeploying/recreating backend or frontend no longer requires restarting nginx afterward.

## Getting Started (local dev, no Docker for app code)

Useful for fast iteration; still requires Postgres + Redis (run those via Docker: `docker compose up -d postgres redis`).

```
cd backend && npm install && npx prisma generate && npx prisma migrate deploy && npm run start:dev
cd frontend && npm install && npm run dev
```

## Environment Variables

**`backend/.env`**

| Variable | Required | Notes |
| --- | --- | --- |
| `NODE_ENV` | no (default `development`) | `production` enables `secure` cookies |
| `PORT` | no (default `4000`) | |
| `DATABASE_URL` | yes | Postgres connection string |
| `REDIS_URL` | yes | Used by BullMQ, ad popup-cap, health checks |
| `CORS_ORIGIN` | **yes** | Exact frontend origin (e.g. `http://localhost:8080`). Required — the app now fails closed rather than silently allowing any origin if this is missing. |
| `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` | yes | Generate real random secrets for anything beyond local dev |
| `JWT_ACCESS_EXPIRY` / `JWT_REFRESH_EXPIRY` / `JWT_REFRESH_EXPIRY_REMEMBER_ME` | no | Defaults: `15m` / `7d` / `30d` |
| `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | yes | Media upload (images/video/chat attachments) |
| `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` | no | Only consumed by `prisma db seed` |
| `FRONTEND_INTERNAL_URL` | no | Where the backend calls the revalidate webhook (Docker: `http://frontend:3000`) |
| `REVALIDATE_SECRET` | no (recommended) | Shared secret for the revalidate webhook; no-ops without it (publishing still succeeds, ISR just won't refresh on-demand) |
| `AD_EXPIRY_CHECK_INTERVAL_MS` | no (default 1h) | How often the ad-expiring-soon sweep runs |

**`frontend/.env.local`** (or Docker Compose `environment:`)

| Variable | Required | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | yes | Baked in at build time — the **browser's** path to the API |
| `API_INTERNAL_URL` | no | Server Components' path to the API (Docker: `http://backend:4000/api/v1`); falls back to `NEXT_PUBLIC_API_URL` |
| `REVALIDATE_SECRET` | no (recommended) | Must match the backend's value exactly |
| `NEXT_PUBLIC_SITE_URL` | no (default `http://localhost:8080`) | Used for canonical URLs, sitemap, JSON-LD |

## Testing

**Backend** (`cd backend`):
```
npm test          # unit tests — Jest, mocked repositories, no DB required
npm run test:e2e   # e2e — boots the real AppModule via Supertest against the real dev Postgres/Redis
```
Unit tests cover the highest-risk business logic: the article workflow state machine (submit/review/publish, BR-2 category-disabled check), the BR-4 ad popup frequency cap, and auth (lockout, MFA branching, concurrent-session detection). E2e tests cover the real login/MFA HTTP flow and RBAC/CSRF enforcement end-to-end. Both are critical-path coverage, not exhaustive — see `backend/src/**/*.spec.ts` and `backend/test/*.e2e-spec.ts`.

**Frontend** (`cd frontend`):
```
npm run test:e2e
```
Playwright, driving the real stack through nginx (`http://localhost:8080` by default — override with `E2E_BASE_URL`). **Requires the Docker stack running first.** Covers login/MFA/RBAC, the full reporter→admin article publish workflow (and its visibility on the public site), real-time chat, and public-site rendering/search/sitemap. See `frontend/e2e/`.

> Both e2e suites run against this project's persistent dev database and rely on accumulated seed state (a Super Admin with MFA already enrolled, a reporter account, at least one published article). See `frontend/e2e/support/credentials.ts` for the exact values and how to override them via env vars against a differently-seeded database.

## Default Accounts (this dev environment)

| Role | Email | Password | Notes |
| --- | --- | --- | --- |
| Super Admin | `admin@newsapp.local` | *(set via SEED_ADMIN_PASSWORD, then changed on first login)* | MFA mandatory |
| News Reporter | provisioned via `/admin/reporters` | *(reporter sets their own via the onboarding link)* | |

## Security Notes

- Access/refresh JWTs in `httpOnly`, `SameSite=Strict` cookies; `secure` in production.
- CSRF defense-in-depth: `SameOriginGuard` rejects state-changing cross-origin requests; fails closed if `CORS_ORIGIN` is misconfigured (see above — this is a hard requirement now, not optional).
- Rate limiting: 100 req/15 min/IP globally; auth-sensitive routes (login, MFA, password reset/change) additionally capped at 10/min.
- Account lockout after 5 failed logins (15 min); concurrent-session detection notifies the user.
- Rich-text article bodies pass through a strict `sanitize-html` allowlist (no scripts, no inline event handlers, no `javascript:` URLs) before persistence — the frontend renders the stored value directly without needing to re-sanitize.
- Cloudinary upload signatures are generated server-side with `folder`/`allowed_formats` baked into the signed payload — a client cannot alter them without invalidating the signature.
- **Known accepted limitations**: MFA TOTP secrets are stored unencrypted at the database-column level (standard practice, but calling it out — envelope encryption would need real key management to be meaningful); no automated dependency-vulnerability patching is applied (see `npm audit` in each package — only moderate-severity, build-tooling-only findings at last check); load testing at the SRS's literal "5,000 req/s" concurrency target was not performed (baseline single-request latency is sub-25ms, well under the 200ms budget, but concurrent-load behavior at that scale is unverified in this environment).

## Deployment Notes

This repo ships a **development** Docker Compose setup (plaintext dev secrets, no TLS termination, single-instance Postgres/Redis). Before deploying anywhere real:

- Replace every `-change-me`/placeholder secret with real generated values, injected via your platform's secret manager — not committed `.env` files.
- Terminate TLS in front of nginx (or replace it with your platform's load balancer) — SRS §13 requires TLS 1.3 with HTTP→HTTPS redirect; this repo's `nginx/nginx.conf` does not do this yet.
- Point `DATABASE_URL`/`REDIS_URL` at managed, backed-up, HA instances rather than the single-container Postgres/Redis this compose file runs — SRS §5.2 calls for a write replica + read replicas, which a single container cannot provide.
- Set `CORS_ORIGIN`/`NEXT_PUBLIC_SITE_URL`/`FRONTEND_INTERNAL_URL` to your real domains.
- Consider a CDN in front of the public routes for the sub-100ms TTFB target (SRS §5.1) — this repo doesn't provision one.
