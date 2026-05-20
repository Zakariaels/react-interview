# Code review — `<ProductList>` (~15 min)

A teammate opened a PR with the component in `ProductList.tsx`. They say it
"works on their machine" but you have concerns.

## Your task

Walk through the file as if you were reviewing the PR. For each issue:

1. **What** is wrong.
2. **Why** it matters (correctness? performance? maintainability? type safety?).
3. **How** you'd fix it.

Prioritize: not all issues are equally important. Lead with the ones that
could bite us in production.

## Constraints

- The team uses React 18, TS strict mode, SWR for data fetching.
- The codebase has a `Product` type — assume it exists somewhere proper.

## Files

- `ProductList.tsx` — the code under review.

You don't need to actually fix the code unless we have time at the end.
