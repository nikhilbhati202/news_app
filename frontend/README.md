# Frontend — Next.js App

See the [root README](../README.md) for setup, environment variables, architecture, and deployment notes.

> **This is not the Next.js you know** — the installed version (16.2.10) has breaking changes vs. older training data (async `cookies()`/`params`, `proxy.ts` not `middleware.ts`, `images.remotePatterns` not `domains`, etc.). Check `node_modules/next/dist/docs/` before assuming an API works the way you remember.

## Quick reference

```
npm run dev          # dev server (Turbopack)
npm run build         # production build
npm run lint          # eslint
npm run test:e2e      # Playwright — requires the Docker stack running (see root README)
```

## Route groups

- `app/(auth)/` — login, forgot/reset/change password
- `app/(public)/` — public site: home, category, article, search (all `force-dynamic`; ISR happens at the fetch/data-cache layer, not route-level static generation — see root README)
- `app/admin/` — Super Admin dashboard (protected)
- `app/reporter/` — Reporter workspace (protected)
- `app/api/revalidate/` — webhook the backend calls after publishing an article

Feature UI lives under `features/<domain>/components/`, matched by `services/<domain>.service.ts` (API calls) and `hooks/use-<domain>.ts` (TanStack Query).
