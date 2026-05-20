# Interviewer notes — DO NOT SHARE WITH CANDIDATE

Keep this file local, or delete it from the branch you share with the candidate.

---

## Session plan (60 min)

| Time   | Block                 |
|--------|-----------------------|
| 0-5    | Warm-up               |
| 5-25   | Live coding: UserTable|
| 25-40  | Code review: ProductList |
| 40-55  | Component design discussion |
| 55-60  | Candidate Q&A         |

---

## Block 1 — Warm-up (5 min)

> "Tell me about a recent data-heavy feature you shipped. What was the trickiest part?"

Listen for: ownership, vocabulary precision, how they frame tradeoffs.

---

## Block 2 — Live coding: `UserTable` (20 min)

**What signals to watch:**

| Signal                              | Mid     | Senior                                                |
|-------------------------------------|---------|-------------------------------------------------------|
| Data fetching                       | useEffect + useState | SWR / React Query, or a clean custom hook |
| Race conditions on search/page change | unaware | mentions or handles (AbortController, SWR key, ignore flag) |
| Debounce                            | setTimeout in handler | `useEffect` + cleanup, or a `useDebounce` hook |
| Sorting                             | mutates `users` | `useMemo` on a copy, stable comparator         |
| Pagination boundaries               | breaks on last page | disables Next correctly, handles `total`     |
| TypeScript                          | uses `User` type    | types the hook return, narrows search input |
| Memoization                         | over-memoizes everything | memoizes only what matters and can say why |
| Testing instinct                    | "I'd test render" | names 2-3 *behavioral* tests with priority    |

**Probing questions to ask while they code:**

- "What happens if the user changes the search while a request is in flight?"
- "If this list had 10k rows on one page, what would you change?"
- "Why did you pick that for state? Could it be derived?"

**Red flags:**
- Reaches for Redux for this.
- Uses `any` to silence the compiler.
- Adds `useCallback` / `useMemo` everywhere by reflex.
- Can't explain *why* a render happens.

---

## Block 3 — Code review: `ProductList` (15 min)

**Planted issues, in priority order:**

1. **Race condition in fetch `useEffect`** — switching `categoryId` quickly can land the
   wrong response. Fix: AbortController, ignore flag, or SWR.
2. **`matchingCount` is derived state stored in `useState`** — should just be computed
   during render (or `useMemo` if expensive). The bonus bug: the `useEffect` is missing
   `filters` in its deps, so changing filters doesn't recompute the count.
3. **`sortOptions` recreated every render** — `useMemo` dep includes it, so the memo
   busts every render and is pointless. Move it outside or use primitive deps.
4. **`Record<string, any>` and `any[]`** — kills type safety. Should be a proper
   `Product` type and a discriminated/typed `Filters`.
5. **`key={i}`** — index keys break when the list reorders (and this list *does* sort).
   Use `p.id`.
6. **`onClick` on `<li>`** — not keyboard accessible. Should be a `<button>` or proper
   role + keyboard handling.
7. **Inline arrow handlers** — minor; only matters if children are memoized.
8. **No loading skeleton / error retry UX** — discussion point, not a bug.

**What "senior" looks like:**
- Leads with the race condition, not the `key={i}`.
- Distinguishes correctness bugs from style preferences.
- Can articulate the *cost* of each fix (why this matters in production).
- Notices the missing `filters` dep without you pointing at it.

---

## Block 4 — Component design (15 min)

> "Design a real-time dashboard with ~20 widgets, each polling or subscribing to
> different data. Users can rearrange, filter globally, and export. Walk me through
> your component architecture and state strategy."

**Probe:**
- Server state vs client state separation (SWR/React Query vs Zustand/Context)
- Avoiding re-render storms (selectors, context splitting, `memo` boundaries)
- Suspense + ErrorBoundary strategy (per-widget vs page-level)
- How they'd test it: unit (logic), component (interaction), e2e (smoke)
- Bundle/perf: code-splitting widgets, virtualization for long lists

**Senior signal:** thinks in terms of *boundaries* (where state lives, where renders
stop, where errors are caught). Talks about *what could go wrong at scale*.

---

## Block 5 — Candidate Q&A (5 min)

What they ask tells you a lot. Strong signals: code review culture, on-call,
how decisions get made, what tech debt looks like.

---

## Scoring rubric (fill in after the session)

| Area               | 1 (no hire) | 2 | 3 (hire) | 4 | 5 (strong hire) |
|--------------------|-------------|---|----------|---|-----------------|
| React expertise    |             |   |          |   |                 |
| TypeScript         |             |   |          |   |                 |
| Architecture       |             |   |          |   |                 |
| Testing instinct   |             |   |          |   |                 |
| Communication      |             |   |          |   |                 |
| Seniority signals  |             |   |          |   |                 |

**Overall:** Strong hire / Hire / No hire / Leaning ___

**Notes:**
