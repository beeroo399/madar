import { act, render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MadarProductExtras } from '../../../app/components/product/MadarProductExtras';
import { resetCompareCache } from '../../../app/hooks/useCompare';
import type { Product } from '@salla.sa/twilight-theme-engine/types';

const theme = vi.hoisted(() => ({ settings: {} as Record<string, unknown> }));
vi.mock('@salla.sa/twilight-theme-engine/providers', () => ({ useTwilight: () => ({ theme }) }));
vi.mock('@salla.sa/twilight-theme-engine/i18n', () => ({
  useTranslation: () => ({ t: (_key: string, fallback: string) => fallback }),
}));

const product = { id: '9', name: 'Pro Headphones', url: '/p/9', subtitle: 'البطارية: ٤٠ ساعة | عزل ضوضاء' } as unknown as Product;

describe('MadarProductExtras', () => {
  beforeEach(() => {
    theme.settings = {};
    window.localStorage.clear();
    resetCompareCache();
  });

  it('shows spec cards from the subtitle and the three default badges', () => {
    const { container } = render(<MadarProductExtras product={product} />);
    expect(container.querySelectorAll('.madar-pdp__specs li')).toHaveLength(2);
    expect(container.querySelectorAll('.madar-pdp__badges li')).toHaveLength(3);
  });

  it("uses the merchant's badge text, hides an emptied badge, and hides all when switched off", () => {
    theme.settings = { madar_badge_warranty: 'Two-year warranty', madar_badge_installments: '' };
    const { container, rerender } = render(<MadarProductExtras product={product} />);
    const badges = container.querySelectorAll('.madar-pdp__badges li');
    expect(badges).toHaveLength(2);
    expect(badges[0].textContent).toBe('Two-year warranty');
    theme.settings = { madar_product_badges: false };
    rerender(<MadarProductExtras product={{ ...product, id: 10 } as unknown as Product} />);
    expect(container.querySelector('.madar-pdp__badges')).toBeNull();
  });

  it('toggles the device in the compare list', () => {
    const { container } = render(<MadarProductExtras product={product} />);
    const button = container.querySelector('.madar-pdp__compare') as HTMLButtonElement;
    act(() => button.click());
    expect(button.getAttribute('aria-pressed')).toBe('true');
    expect(JSON.parse(window.localStorage.getItem('madar_compare')!)[0].id).toBe(9);
  });
});
