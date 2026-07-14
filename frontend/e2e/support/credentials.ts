// Known state of THIS project's dev database, accumulated across the
// build's phases (backend/prisma/seed.ts only bootstraps the initial Super
// Admin row — the real password and MFA secret below were set up manually
// afterward via the app's own onboarding/MFA-setup flow). Override via env
// vars if running against a freshly seeded database with different values.
export const REPORTER_EMAIL =
  process.env.E2E_REPORTER_EMAIL ?? "news.reporter@newsapp.local";
export const REPORTER_PASSWORD =
  process.env.E2E_REPORTER_PASSWORD ?? "ReporterPass1!";
export const ADMIN_EMAIL = process.env.E2E_ADMIN_EMAIL ?? "admin@newsapp.local";
export const ADMIN_PASSWORD = process.env.E2E_ADMIN_PASSWORD ?? "ResetPass789!";
export const ADMIN_MFA_SECRET =
  process.env.E2E_ADMIN_MFA_SECRET ?? "WGSMUDIPFN26IDUJ62OYRPHBZKIIPDOZ";
