import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { COMPARE_MAX, resetCompareCache, useCompare } from '../../app/hooks/useCompare';

const item = (id: number) => ({ id, name: `Device ${id}` });

describe('useCompare', () => {
  beforeEach(() => {
    window.localStorage.clear();
    resetCompareCache();
  });

  it('adds and removes a device, and saves the list', () => {
    const { result } = renderHook(() => useCompare());
    act(() => result.current.toggle(item(1)));
    expect(result.current.has(1)).toBe(true);
    expect(JSON.parse(window.localStorage.getItem('madar_compare')!)).toHaveLength(1);
    act(() => result.current.toggle(item(1)));
    expect(result.current.items).toEqual([]);
  });

  it(`keeps at most ${COMPARE_MAX} devices, dropping the oldest`, () => {
    const { result } = renderHook(() => useCompare());
    act(() => [1, 2, 3, 4].forEach((id) => result.current.toggle(item(id))));
    expect(result.current.items.map((entry) => entry.id)).toEqual([2, 3, 4]);
  });

  it('matches ids sent as strings', () => {
    const { result } = renderHook(() => useCompare());
    act(() => result.current.toggle({ id: '7' as unknown as number, name: 'x' }));
    expect(result.current.has(7)).toBe(true);
  });

  it('shares one list between hooks', () => {
    const a = renderHook(() => useCompare());
    const b = renderHook(() => useCompare());
    act(() => a.result.current.toggle(item(5)));
    expect(b.result.current.has(5)).toBe(true);
    act(() => b.result.current.clear());
    expect(a.result.current.items).toEqual([]);
  });
});
