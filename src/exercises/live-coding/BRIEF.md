# Live coding — `<UserTable>` (~20 min)

Build a `<UserTable>` component that displays a paginated list of users.

## Requirements

1. **Fetch** users from `fetchUsers({ page, pageSize, search })` exported from `../../api/users`.
   The function returns `{ users, total }` and simulates network latency.
2. **Pagination** — page size of 10. Show `Prev` / `Next` buttons and the current page.
   Disable them appropriately at the boundaries.
3. **Sorting** — clicking the `Name` or `Created at` column headers toggles sort order
   (client-side, only on the current page is fine).
4. **Search** — an input filters by name or email. **Debounce** by ~300ms so typing
   doesn't fire a request per keystroke.
5. **Loading & error states** — show something sensible.

## What we'll discuss after

- Your choice of data-fetching approach and why
- Which renders you'd memoize and which you wouldn't
- What 2-3 tests you'd add first

## Files

- `UserTable.tsx` — start here.
- `UserTable.test.tsx` — one example test is provided; add more if you have time.
- `../../api/users.ts` — already wired, do not modify.

## Run it

```bash
yarn dev       # then open http://localhost:5173/live-coding
yarn test      # watch mode
yarn typecheck # strict TS
```
