# React Senior Interview

Welcome! This repo contains two short exercises for our technical interview.

## Setup (5 min before the session, please)

```bash
yarn install      # installs deps + sets up the MSW service worker (postinstall)
yarn dev          # http://localhost:5173
yarn test         # vitest watch mode (in a second terminal)
yarn typecheck    # one-shot TS check
```

If the postinstall step is skipped for any reason, run it manually once:

```bash
npx msw init public/ --save
```

Recommended browser extension: **React DevTools**.

Node 20+ recommended. Yarn or pnpm both fine — pick whichever you prefer.

## Exercises

1. **Live coding** — `src/exercises/live-coding/BRIEF.md`
2. **Code review** — `src/exercises/code-review/BRIEF.md`

We'll do them together in the session. Read the briefs ahead of time if you like;
no need to write anything before we meet.

## Stack

- React 18, TypeScript 5 (strict), Vite 6
- SWR for data fetching (use it if you like — alternatives are fine too)
- Vitest + React Testing Library
- MSW for API mocking (already wired — endpoints just work, visible in the Network tab)

Good luck — have fun!
