# Phase 1 — Project Analysis & Roadmap

Project: Modern News Reporting & Publishing Platform (SRS v1.0.0, 2026-07-13)

## Decisions Locked In

- **Storage:** Cloudinary (image/video upload + transforms), not AWS S3.
- **Auth:** Custom JWT issued by NestJS (access + refresh, httpOnly cookies), no NextAuth.js.
- **Real-time notifications:** Socket.IO only; no Firebase Cloud Messaging. FCM deferred to Future Enhancements if ever needed.

## 1. Project Understanding

A three-audience content platform:

- **Public site** — SSR/ISR news reading experience, SEO-critical, ad-monetized, no auth required to read.
- **Reporter workspace** — authenticated CSR dashboard for drafting/submitting articles, chatting with admin, tracking submission status.
- **Admin control center** — MFA-gated CSR dashboard for reporter provisioning, editorial review (approve/reject/schedule), ad inventory, global chat, audit logs, platform config.

Core lifecycle: Admin provisions reporter → reporter drafts & submits article → status flows `DRAFT → PENDING_APPROVAL → (APPROVED|REJECTED) → PUBLISHED|SCHEDULED` → admin decision triggers ISR revalidation + notifications → public site reflects new content.

Two supporting real-time systems (Socket.IO-backed): internal messaging (admin↔reporter) and a notification hub (in-app + email), plus an internally-managed ad system (no third-party ad networks).

## 2. Module Breakdown

| # | Module | Owner Actors | Depends On |
|---|--------|-------------|------------|
| 1 | Auth & Session | All | — |
| 2 | User/Reporter Management | Admin | Auth |
| 3 | Category Management | Admin | Auth |
| 4 | News/Article Management | Reporter, Admin | Auth, Category, Media |
| 5 | Media/Upload (Cloudinary) | Reporter, Admin | Auth |
| 6 | Editorial Review Workflow | Admin | Article |
| 7 | Advertisement Module | Admin, Public | Auth, Media |
| 8 | Messaging (real-time) | Reporter, Admin | Auth |
| 9 | Notification Hub | All | Auth, all producers (2,4,6,7,8) |
| 10 | Public Website (read/search/SEO) | Public | Article, Category, Ad |
| 11 | Audit Log / Activity Tracking | Admin | all mutating modules |
| 12 | Dashboard/Analytics | Reporter, Admin | Article, Ad, Notification |

Dependency direction is roughly linear (Auth → Users/Categories → Articles/Media → Review/Ads/Messaging → Notifications → Public/Dashboards), which is why the phase order below follows that chain.

## 3. Feature List (traced to SRS)

**Auth (FR-AUTH 1–4):** JWT session (access + refresh), reporter accounts created only by admin (no public reporter signup), MFA for admin, 5-attempt lockout for 15 min, forgot/reset/change password, remember me, protected routes/middleware.

**News (FR-NEWS 1–4, BR-1..3):** Block-style rich text editor, full metadata set (headline, short desc, body, featured image, galleries, category, tags, author, location, status), slug auto-generation with dedup checksum suffix, SEO meta title/description/keywords, admin approve/reject with feedback notes, immediate or scheduled publish, category must be active to publish, media hidden until published.

**Advertisement (FR-AD 1–4, BR-4):** Banner/Sidebar/Popup placements, start/end scheduling, enable/disable toggle, impression/click telemetry (no PII), max one popup per session per 30-minute window.

**Messaging (FR-MSG 1–3):** WebSocket rooms between admin and reporters, typing indicators, read receipts, message search, attachments/images up to 10MB via Cloudinary signed uploads.

**Notifications (FR-NOTIF 1–2):** In-app + email for reporter provisioning, article lifecycle events, chat messages, ad-expiry-in-48h, security events (password change, concurrent session detected). Delivered in-app via Socket.IO (see open decision #3 below re: FCM).

**Public site:** article listing/detail, category/tag filter, full-text search, pagination, related/trending news, view counter, reading-time, ad slots.

**Dashboards:** stats, charts, latest articles, pending reviews, recent activity, notifications, quick actions — separate views for Admin vs Reporter.

## 4. Architecture

Decoupled: Next.js (App Router) frontend ⟷ NestJS backend over REST + WebSocket, Nginx reverse proxy in front, PostgreSQL (Prisma) as system of record, Redis for cache/session/BullMQ queues, S3 for object storage.

Backend follows Clean Architecture / DDD-lite per module:
```
Controller (thin, DTO validation only)
   → Service (business rules, orchestration)
      → Repository (Prisma queries only)
```
Cross-cutting: Guards (JWT, roles), Interceptors (logging, transform response), Filters (global exception → standardized error payload from SRS §12.1), Pipes (class-validator DTOs).

Frontend: feature-based modules under `features/`, server components for public/SEO routes (SSR/ISR), client components + Zustand for authenticated dashboards, TanStack Query for all server-state fetching/caching, React Hook Form + Zod mirroring backend DTOs.

## 5. Database Design Overview (Prisma/PostgreSQL)

Core entities per SRS §9, normalized further for real modules not fully specified there:

- **User** (id, email, password_hash, role[SUPER_ADMIN|NEWS_REPORTER], profile_data JSONB, is_active, mfa_secret?, failed_login_count, locked_until, created_at, updated_at)
- **Article** (id, slug, headline, short_description, content_rich, featured_image_url, media_urls JSONB, status enum, category_id FK, author_id FK, location, publish_date, seo_meta JSONB, metrics JSONB, feedback_note, created_at, updated_at)
- **Category** (id, name, slug, is_enabled)
- **Tag** (id, name) + **ArticleTag** join table (normalizing the SRS's implicit tag array into a real many-to-many so filters/uniqueness/sanitization in §11.1 are enforceable at the DB level)
- **Advertisement** (id, placement_type enum, asset_url, target_redirect_url, schedule_start, schedule_end, is_active, telemetry JSONB)
- **Conversation** + **Message** (real entities behind FR-MSG — sender_id, recipient/room, body, attachments JSONB, read_at, created_at)
- **Notification** (id, user_id, type, payload JSONB, read_at, created_at)
- **AuditLog** (append-only: actor_id, action, entity, entity_id, metadata JSONB, created_at) — backs SRS §13 activity tracking
- **RefreshToken** / session table — backs secure JWT rotation + "concurrent session detected" requirement

Indexes: `Article.slug` (unique), `Article.status + publish_date` (composite, for public queries), `User.email` (unique), full-text index on `Article.headline/short_description` (or defer to a search-optimized query later).

## 6. Folder Structure

**Frontend (`/frontend`)**
```
app/                 (route groups: (public)/, (reporter)/, (admin)/)
components/          (shared shadcn-based UI primitives)
features/            (auth, articles, ads, messaging, notifications, dashboard)
layouts/
hooks/
services/            (API client wrappers per feature)
store/               (zustand)
providers/           (TanStack Query, theme, socket)
validations/         (zod schemas, mirrored to backend DTOs)
types/
constants/
lib/ utils/ styles/
```

**Backend (`/backend`)**
```
src/
  modules/
    auth/ users/ categories/ articles/ media/ advertisements/
    messaging/ notifications/ audit-log/ dashboard/
  common/ (filters, interceptors, decorators, guards, pipes)
  config/
  prisma/ (schema.prisma, migrations, seed.ts)
```
Each module: `*.controller.ts`, `*.service.ts`, `*.repository.ts`, `dto/`, `entities/` (or Prisma types).

**Infra:** `docker-compose.yml`, `nginx/`, `.github/` (CI, later phase), root `docs/`.

## 7. API Module Overview (`/api/v1`)

- `auth/*` — login, refresh, logout, forgot-password, reset-password, change-password, MFA verify
- `admin/reporters/*` — provision, list, status toggle, delete
- `articles/*` — reporter CRUD (draft/submit/update), admin review (approve/reject/schedule), public read (filter/search/pagination)
- `categories/*`, `tags/*` — admin CRUD, public read
- `media/*` — S3 presigned URL issuance, upload finalize
- `advertisements/*` — admin CRUD, public serve-eligible-ad, telemetry increment (impression/click)
- `messages/*` + WS gateway — conversations, rooms, history, typing/read events
- `notifications/*` + WS gateway — list, mark-read, unread-count
- `audit-logs/*` — admin read-only
- `dashboard/*` — role-specific aggregated stats

All responses follow the SRS §12.1 standard envelope; all list endpoints support pagination/filtering consistently.

## 8. Module Dependency Mapping

```
Auth ──┬──> Users/Reporters ──> Articles ──┬──> Editorial Review ──> Public Site
       │                        (+Media)   ├──> Notifications <──┬── Messaging
       └──> Audit Log <─────────────────────┴──> Advertisements ─┘
                (cross-cutting: every mutating action writes an audit entry)
Dashboard reads from Articles + Advertisements + Notifications (no module depends on Dashboard).
```

## 9. Development Roadmap (maps to your Phase 2–10 list)

| Phase | Deliverable | Exit Criteria |
|---|---|---|
| 2 | Scaffolding: Next.js + NestJS + Prisma + Postgres + Redis + Docker Compose + Tailwind/shadcn wired, health-check endpoints | `docker compose up` runs both apps, DB migrates, frontend hits a backend health route |
| 3 | Auth | Login/logout/refresh/forgot/reset/change password, MFA for admin, lockout, protected routes both sides |
| 4 | User Management | Admin provisions/disables reporters, onboarding email, forced password change on first login |
| 5 | News Management | Full article CRUD + workflow states + SEO/slug engine + media upload + review actions |
| 6 | Advertisement Module | CRUD, scheduling, telemetry, popup frequency-cap rule |
| 7 | Messaging | WS gateway, rooms, attachments, read receipts, typing |
| 8 | Notification Module | In-app + email dispatch wired to all producer events, notification center UI |
| 9 | Public Website | SSR/ISR listing/detail, search/filter/pagination, ad slots, related/trending |
| 10 | Testing, perf, security audit, docs, deploy prep | Coverage targets met, Lighthouse ≥90, security checklist passed, README/API docs complete |

Each phase ends with: files created/modified, dependencies installed, env vars added, DB/migration changes, commands to run, and testing instructions — per your instructions.
