/**
 * Implement `memoize` so that:
 *   - calling the returned function with the same arguments returns a cached result.
 *   - `fn` is invoked at most once per unique argument set.
 *   - works for functions with any number of arguments.
 *
 * Run the tests:
 *   yarn test src/exercises/bonus/utilities/memoize
 */
export function memoize<TArgs extends unknown[], TResult>(
  _fn: (...args: TArgs) => TResult,
): (...args: TArgs) => TResult {
  throw new Error('Implement me');
}
