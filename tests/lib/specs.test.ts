import { describe, expect, it } from 'vitest';
import { looksLikeSpecs, parseSpecs } from '../../app/lib/specs';

describe('parseSpecs', () => {
  it('reads labelled specs separated by bars', () => {
    expect(parseSpecs('البطارية: ٤٠ ساعة | الشاشة: ١٤ إنش')).toEqual([
      { label: 'البطارية', value: '٤٠ ساعة' },
      { label: 'الشاشة', value: '١٤ إنش' },
    ]);
  });

  it('keeps unlabelled parts as plain specs and honours the limit', () => {
    expect(parseSpecs('عزل ضوضاء · بلوتوث 5.3 · مقاومة للماء', 2)).toEqual([
      { value: 'عزل ضوضاء' },
      { value: 'بلوتوث 5.3' },
    ]);
  });

  it('gives nothing for an empty or missing subtitle', () => {
    expect(parseSpecs('')).toEqual([]);
    expect(parseSpecs(undefined)).toEqual([]);
  });

  it('tells a spec list from a plain sentence', () => {
    expect(looksLikeSpecs('أفضل سماعة لهذا الموسم')).toBe(false);
    expect(looksLikeSpecs('الوزن: ١ كجم')).toBe(true);
    expect(looksLikeSpecs('عزل | بلوتوث')).toBe(true);
  });
});
