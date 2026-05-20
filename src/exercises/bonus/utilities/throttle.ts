/**
 * Implement `throttle` so that:
 *   - `fn` is called at most once per `ms` window.
 *   - the first call invokes immediately (leading edge).
 *   - subsequent calls within the window are dropped.
 *   - after the window elapses, the next call invokes again immediately.
 *
 * Run the tests:
 *   yarn test src/exercises/bonus/utilities/throttle
 */
export function throttle<TArgs extends unknown[]>(
  _fn: (...args: TArgs) => void,
  _ms: number,
): (...args: TArgs) => void {
  throw new Error('Implement me');
}
