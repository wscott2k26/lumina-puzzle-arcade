# Lumina v2.0.0 — Release QA

## Verified green

- Remote clean install completed successfully on Node 20.20.2.
- `npm run typecheck` passed after release config hardening.
- `npm run lint` passed.
- `npm run build` passed with Vite 6.4.3.
- 2,031 modules transformed in the final patched build.
- React Router upgraded to 7.18.2 to clear the prior advisories.
- `npm audit --omit=dev --audit-level=high` returned **0 vulnerabilities** on the validated dependency tree.
- PWA manifest/icons/service worker are present.
- API routes for health, player cloud sync, leaderboard, daily challenges, game results and account deletion are present.
- Neon Auth proxy, Google/email-password flows and guest-first local play are wired.
- Database schema is included at `database/schema.sql`.

## Release configuration

Server-side secrets are intentionally not included in this archive. Production hosting must provide `DATABASE_URL` and `OPENAI_API_KEY`. `NEON_AUTH_URL` is documented in `.env.example`; Apple auth remains disabled until Apple provider credentials are configured.

## Build identity

Package: `lumina-puzzle-arcade`
Version: `2.0.0`
React Router: `7.18.2`

This archive is the source tree corresponding to the dependency/configuration set that passed the remote production build and security audit.
