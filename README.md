# Lumina — Puzzle Arcade

Lumina is a premium, guest-first daily puzzle arcade built around a short repeatable ritual: open the app, receive three fresh challenges, play across the arcade, build a streak, earn XP/Lumens, and unlock achievements.

## What is included

- **Premium Lumina visual system** — animated aurora lighting, layered glass surfaces, responsive mobile layout, safe-area support, motion, haptics/sound hooks, and reduced-motion support.
- **Daily challenge deck** — exactly three challenges per day, kept fixed once play begins.
- **AI challenge generation** — optional server-side OpenAI Responses API endpoint with strict structured output.
- **Offline-safe fallback** — deterministic personalized local challenges are immediately available if AI/network/server configuration is unavailable.
- **Guest-first startup** — the four core games do not wait for Base44/auth/backend services before rendering.
- **Progression** — XP, levels, Lumens, activity streaks, personal bests, wins, daily completion rewards, and 10 achievements.
- **Four games** — Block Flow, 2048, Memory Match, and Quiz Planet.
- **2048 continuation flow** — reaching 2048 celebrates immediately and allows the player to keep going.
- **Adaptive Block Flow coach** — local move-scoring guidance is labeled accurately as adaptive logic rather than falsely presented as AI.
- **Trivia learning feedback** — correct-answer feedback and evergreen-biased question cleanup.
- **Shareable daily progress** — Web Share API with clipboard fallback.
- **PWA shell** — manifest, install icons, Apple touch icon, service worker, offline navigation fallback, and SPA routing support.
- **Crash guard** — an app-level error boundary provides a recovery screen instead of a blank page when a render error occurs.

## Daily challenge architecture

The client always has a usable local challenge deck first. It then attempts `POST /api/daily-challenges` for an AI-generated deck.

If the AI response is valid and the player has not started the day's deck, Lumina caches and uses it. Once any daily challenge is completed, that day's deck is locked so a late network response cannot swap goals mid-session.

The server validates the model output by using a strict JSON schema, while the client validates game, metric, target range, uniqueness, and count again before accepting the response.

## Environment variables

Create these in the deployment environment. **Never expose the OpenAI key in Vite/browser variables.**

```bash
OPENAI_API_KEY=
OPENAI_MODEL=gpt-5.6-luna
```

`OPENAI_MODEL` is optional; the endpoint defaults to `gpt-5.6-luna`.

When `OPENAI_API_KEY` is absent or the request fails, Lumina continues with its deterministic local daily deck.

## Local development

```bash
npm install
npm run dev
```

Production QA:

```bash
npm run qa
```

`npm run qa` runs TypeScript checking, ESLint, and the production Vite build.

## Deployment

The included `vercel.json` preserves filesystem/serverless routes first and falls back to `index.html` for client-side routes. The AI endpoint lives at:

```text
/api/daily-challenges
```

For another hosting provider, preserve the same behavior: serverless/API routes must resolve before the SPA catch-all.

## Accounts

Core play is intentionally guest-first and local. The inherited Base44 sign-in pages remain lazy-loaded as optional account scaffolding, but **local gameplay progress is not represented as cloud-synced in this package**. Connect a production user/progress database before marketing cloud sync, cross-device progress, or global leaderboards.

## Product guardrails

Lumina's progress language is entertainment-focused. The daily challenge prompt explicitly avoids IQ, diagnosis, medical, or cognitive-health claims.

## QA notes

Static source checks in this package include:

- JS/JSX syntax parse across the source tree
- JSON validation for package/manifest/deployment config
- local import resolution checks
- branding/prototype-string sweep
- secret-pattern sweep
- PWA asset presence and icon dimension checks

A clean `npm run qa` should still be run in a normal networked development/CI environment before production deployment.
