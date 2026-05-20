import { describe, it, expect, vi } from 'vitest';
import { once } from './once';

describe('once', () => {
  it('calls the original only on the first invocation', () => {
    const fn = vi.fn(() => 'hello');
    const o = once(fn);
    o(); o(); o();
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('returns the cached first result on subsequent calls', () => {
    const fn = vi.fn(() => Math.random());
    const o = once(fn);
    const a = o();
    const b = o();
    const c = o();
    expect(a).toBe(b);
    expect(b).toBe(c);
  });

  it('forwards arguments on the first call', () => {
    const fn = vi.fn((a: number, b: number) => a + b);
    const o = once(fn);
    expect(o(2, 3)).toBe(5);
    expect(o(10, 20)).toBe(5);
  });
});
