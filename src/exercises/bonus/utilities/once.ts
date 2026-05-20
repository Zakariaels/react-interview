/**
 * Implement `once` so that:
 *   - `fn` is called at most once, on the first invocation.
 *   - subsequent calls return the cached first result without invoking `fn`.
 *   - argument and return types are preserved.
 *
 * Run the tests:
 *   yarn test src/exercises/bonus/utilities/once
 */
export function once<TArgs extends unknown[], TResult>(
  _fn: (...args: TArgs) => TResult,
): (...args: TArgs) => TResult {
  throw new Error('Implement me');
}
