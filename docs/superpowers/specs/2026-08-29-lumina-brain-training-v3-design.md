# Lumina Brain Training v3 Design

## Goal
Turn Lumina from a four-game puzzle arcade into a premium, functional daily brain-game product with a five-minute personalized workout, nine playable games, performance insights, accessibility controls, progression, cloud sync, and rankings.

## Product principles
- Real gameplay only; no misleading ad/gameplay mismatch.
- Personalization uses Lumina game performance, never medical or diagnostic claims.
- Guest play remains instant and offline-safe.
- Signed-in users keep cloud progress and community rankings.
- High-end glass/gradient visual language stays consistent across every game.
- Comfort Mode increases control size and reduces visual motion.

## Architecture
The React/Vite client owns gameplay and local progress. `PlayerContext` normalizes all game results into XP, Lumens, streaks, achievements, skill scores, daily workout state, and cloud sync. Daily workouts always have a deterministic local five-game fallback and may be replaced, before play starts, by a validated server-generated AI workout. Neon stores signed-in profiles, daily decks, and best-effort analytics events. OpenAI-backed endpoints generate only structured daily workouts and coaching summaries.

## Training library
Core games remain Block Flow, 2048, Memory Match, and Quiz Planet. v3 adds Color Focus, Quick Tap, Math Sprint, Word Spark, and Tile Calm. The six displayed performance areas are Memory, Focus, Speed, Math, Logic, and Words.

## Reliability
Gameplay must continue if auth, AI, analytics inserts, or the network are unavailable. New-game analytics events are explicitly non-blocking until the production database constraint accepts all v3 game identifiers. Player-profile cloud sync is the source of truth for progression.

## Validation
`npm run qa` runs the brain-game logic tests, TypeScript checking, ESLint, and a production Vite build. GitHub Actions runs the same gate for feature branches, pull requests, and main.
