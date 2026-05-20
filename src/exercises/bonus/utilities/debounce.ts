/**
 * Implement `debounce` so that:
 *   - the returned function delays calling `fn` until `ms` have passed
 *     without any new invocation.
 *   - if the returned function is called again before the delay expires,
 *     the timer resets — the latest arguments win.
 *
 * Run the tests:
 *   yarn test src/exercises/bonus/utilities/debounce
 */
export function debounce<TArgs extends unknown[]>(
  _fn: (...args: TArgs) => void,
  _ms: number,
): (...args: TArgs) => void {
  throw new Error('Implement me');
}
