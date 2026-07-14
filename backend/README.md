# Backend — NestJS API

See the [root README](../README.md) for setup, environment variables, architecture, and deployment notes.

## Quick reference

```
npm run start:dev     # dev server with watch
npm run build         # nest build -> dist/
npm run lint          # eslint --fix
npm test              # unit tests (Jest, mocked repositories)
npm run test:e2e      # e2e tests (Supertest against the real dev Postgres/Redis)
npx prisma migrate dev --name <name>   # create + apply a migration
npx prisma db seed                     # bootstrap the Super Admin account
```

Feature modules live under `src/modules/*`, each following controller → service → repository. Global cross-cutting concerns (guards, filters, interceptors) are registered once in `src/app.module.ts`.
