# Lumina Brain Training v3 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship Lumina v3 as a premium five-minute brain-training app with nine functional games, adaptive daily workouts, gameplay insights, Comfort Mode, rankings, and resilient cloud/AI behavior.

**Architecture:** Keep gameplay client-first and guest-safe, centralize progression and adaptive scoring in `playerProgress`/`PlayerContext`, and use serverless endpoints for authenticated AI/deck/analytics functions. Treat analytics event logging as non-blocking; profile sync remains progression truth.

**Tech Stack:** React 18, Vite 6, React Router, Framer Motion, Tailwind CSS, Neon Postgres, OpenAI Responses API, Vercel.

**Spec:** `docs/superpowers/specs/2026-08-29-lumina-brain-training-v3-design.md`

## Global Constraints
- No medical, diagnostic, IQ, dementia, ADHD, intelligence, personality, or cognitive-health claims.
- Guest gameplay must remain usable without auth, AI, or network access.
- Daily workout must contain exactly five unique playable games.
- Comfort Mode must enlarge controls and reduce visual motion.
- Production gate is `npm run qa` plus live-route/runtime verification.

---

### Task 1: Brain-game logic
**Files:** Create `src/lib/brainGames.js`; create `tests/brainGames.test.mjs`.
- [x] Write tests for focus choice evaluation, reaction scoring, math scoring, and word normalization.
- [x] Verify the tests fail before the module exists.
- [x] Implement the minimal helpers.
- [x] Verify the tests pass.

### Task 2: Training library UI
**Files:** Create `src/pages/ColorFocus.jsx`, `QuickTap.jsx`, `MathSprint.jsx`, `WordSpark.jsx`, `TileCalm.jsx`; modify `src/App.jsx`, `src/pages/Home.jsx`, `src/components/lumina/ChallengeCard.jsx`.
- [x] Add five functional game routes and high-end glass/gradient cards.
- [x] Wire each game into progression and daily-challenge completion.
- [x] Preserve the four original games as secondary library choices.

### Task 3: Adaptive progression and daily workout
**Files:** Modify `src/lib/playerProgress.js`, `src/context/PlayerContext.jsx`, `src/pages/Daily.jsx`, `api/daily-challenges.js`.
- [x] Expand player stats to all nine games and six training areas.
- [x] Generate deterministic five-game fallback workouts.
- [x] Validate AI workouts as exactly five unique legal challenges.
- [x] Raise the daily sweep reward to match the five-game workout.

### Task 4: Insights, Comfort Mode, rankings
**Files:** Create `src/pages/Insights.jsx`, `api/insights.js`, `src/comfort.css`; modify `src/pages/Profile.jsx`, `src/pages/Leaderboard.jsx`, `api/leaderboard.js`, `src/main.jsx`.
- [x] Add game-performance insights with safe language.
- [x] Add Comfort Mode and persistent synced preference.
- [x] Extend leaderboards to v3 game types.

### Task 5: Backend resilience and release gate
**Files:** Modify `api/_lib/player.js`, `api/game-result.js`, `database/schema.sql`, `package.json`; create `.github/workflows/quality.yml`.
- [x] Expand backend progress sanitization to v3 stats.
- [x] Make analytics logging non-blocking for new game identifiers until the production DB constraint is expanded.
- [x] Update canonical schema for all v3 game identifiers.
- [x] Run logic tests, typecheck, lint, production build, and live deployment checks.
