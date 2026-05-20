import { describe, it, expect, vi } from 'vitest';
import { memoize } from './memoize';

describe('memoize', () => {
  it('returns the same result for the same single argument', () => {
    const fn = vi.fn((x: number) => x * 2);
    const m = memoize(fn);
    expect(m(2)).toBe(4);
    expect(m(2)).toBe(4);
    expect(m(2)).toBe(4);
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('calls the original for different arguments', () => {
    const fn = vi.fn((x: number) => x * 2);
    const m = memoize(fn);
    m(1);
    m(2);
    m(1);
    m(3);
    m(2);
    expect(fn).toHaveBeenCalledTimes(3);
  });

  it('supports multi-argument functions', () => {
    const fn = vi.fn((a: number, b: number) => a + b);
    const m = memoize(fn);
    expect(m(1, 2)).toBe(3);
    expect(m(1, 2)).toBe(3);
    expect(m(2, 1)).toBe(3);
    expect(fn).toHaveBeenCalledTimes(2);
  });

  it('preserves return values correctly across many keys', () => {
    const fn = vi.fn((s: string) => s.toUpperCase());
    const m = memoize(fn);
    expect(m('a')).toBe('A');
    expect(m('b')).toBe('B');
    expect(m('a')).toBe('A');
    expect(fn).toHaveBeenCalledTimes(2);
  });
});
