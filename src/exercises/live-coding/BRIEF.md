# Live coding — `<UserTable>` (~20 min)

Build a `<UserTable>` component that displays a paginated list of users.

## How to visualize your work

```bash
yarn dev
```

Then open **http://localhost:5173/live-coding** — your component renders there
with hot reload (every save updates the page instantly). Open the browser
**DevTools → Network tab** to see the API calls in flight.

## API

A REST endpoint is available:

```
GET /api/users?page=1&pageSize=10&search=alice
→ { users: User[], total: number }
```

A typed wrapper is provided — feel free to use it, or call `fetch` directly,
or use SWR (already installed):

```ts
import { fetchUsers, type User } from '../../api/users';
```

The endpoint is served by a local mock (MSW) with realistic latency — no
internet needed.

## Requirements

1. **List** users from the endpoint. Page size of 10.
2. **Pagination** — `Prev` / `Next` buttons and the current page. Disable them
   appropriately at the boundaries.
3. **Sorting** — clicking the `Name` or `Created at` column headers toggles
   sort order (client-side on the current page is fine).
4. **Search** — an input filters by name or email. Typing should not fire a
   request per keystroke.
5. **Loading & error states** — show something sensible.

## Files

- `UserTable.tsx` — start here.
- `UserTable.test.tsx` — one example test is provided; add more if you'd like.
- `../../api/users.ts` — already wired, do not modify.

## Commands

```bash
yarn dev        # http://localhost:5173/live-coding
yarn test       # vitest watch mode
yarn typecheck  # strict TS
```
