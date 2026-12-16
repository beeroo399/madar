import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render } from '@testing-library/react';
import { MadarHero } from '../../../app/components/home/MadarHero';
import { MadarCategories } from '../../../app/components/home/MadarCategories';
import { MadarFeatures } from '../../../app/components/home/MadarFeatures';
import { MadarSpotlight } from '../../../app/components/home/MadarSpotlight';

vi.mock('@salla.sa/twilight-theme-engine/common', () => ({
  Link: ({ to, children, className }: { to: string; children?: React.ReactNode; className?: string }) => (
    <a href={to} className={className}>
      {children}
    </a>
  ),
}));

// The categories block falls back to the store's categories through React Query.
const storeCategories = vi.hoisted(() => ({ list: [] as Array<{ id: number; name: string; url: string }> }));
vi.mock('@tanstack/react-query', () => ({
  useQuery: () => ({ data: storeCategories.list }),
}));
vi.mock('@salla.sa/twilight-theme-engine/api/category', () => ({
  category: { queries: { list: () => ({ queryKey: ['categories'] }) } },
}));

vi.mock('@salla.sa/twilight-theme-engine/utils/cdn-image', () => ({
  getCdnImageUrl: (src?: string) => src,
}));

describe('MadarHero', () => {
  const slides = [
    { title: 'Sound', kicker: 'Audio', label: 'Headphones', button_text: 'Shop', url: '/audio' },
    { title: 'Laptops', label: 'Laptops' },
    { title: 'Watches', label: 'Watches' },
  ];

  it('renders nothing without slides', () => {
    const { container } = render(<MadarHero data={{ slides: [] }} />);
    expect(container.innerHTML).toBe('');
  });

  it('opens the first slide and moves to the panel clicked', () => {
    const { getByRole, container } = render(<MadarHero data={{ slides, autoplay: false }} />);
    const active = () => container.querySelector('.madar-hero__panel.is-active');
    expect(active()?.getAttribute('aria-label')).toBe('Headphones');
    expect(container.querySelector('.madar-hero__text.is-active')?.textContent).toContain('Sound');

    fireEvent.click(getByRole('button', { name: 'Watches' }));
    expect(active()?.getAttribute('aria-label')).toBe('Watches');
    expect(container.querySelector('.madar-hero__text.is-active')?.textContent).toContain('Watches');
  });

  it('shows at most four slides', () => {
    const many = Array.from({ length: 6 }, (_, i) => ({ title: `S${i}`, label: `L${i}` }));
    const { container } = render(<MadarHero data={{ slides: many, autoplay: false }} />);
    expect(container.querySelectorAll('.madar-hero__panel')).toHaveLength(4);
  });
});

describe('MadarCategories', () => {
  it('renders a colour card per category', () => {
    const { container } = render(
      <MadarCategories
        data={{
          title: 'Shop by category',
          categories: [
            { id: 1, name: 'Phones', url: '/phones' },
            { id: 2, name: 'Laptops', url: '/laptops' },
          ],
        }}
      />
    );
    const cards = container.querySelectorAll('a.madar-cat');
    expect(cards).toHaveLength(2);
    expect(cards[0].className).toContain('madar-card--slate');
    expect(cards[1].className).toContain('madar-card--bronze');
  });

  it('renders nothing when neither the block nor the store has categories', () => {
    storeCategories.list = [];
    const { container } = render(<MadarCategories data={{ categories: [] }} />);
    expect(container.innerHTML).toBe('');
  });

  it("shows the store's own categories when none are picked", () => {
    storeCategories.list = [
      { id: 1, name: 'Phones', url: '/phones' },
      { id: 2, name: 'Audio', url: '/audio' },
      { id: 3, name: 'Watches', url: '/watches' },
    ];
    const { container } = render(<MadarCategories data={{ categories: [] }} />);
    expect(container.querySelectorAll('a.madar-cat')).toHaveLength(3);
    storeCategories.list = [];
  });
});

describe('MadarFeatures', () => {
  it('skips items without a title', () => {
    const { container } = render(
      <MadarFeatures data={{ items: [{ title: 'Fast shipping' }, { subtitle: 'no title' }] }} />
    );
    expect(container.querySelectorAll('.madar-feature')).toHaveLength(1);
  });
});

describe('MadarSpotlight', () => {
  const specs = [
    { value: '16GB', label: 'RAM' },
    { value: '14in', label: 'Screen' },
    { value: '18h', label: 'Battery' },
    { value: '1.2kg', label: 'Weight' },
    { value: 'extra', label: 'ignored' },
  ];

  it('floats up to four specs and draws the device when there is no photo', () => {
    const { container } = render(<MadarSpotlight data={{ title: 'Fast', specs }} />);
    expect(container.querySelectorAll('.madar-spot__call')).toHaveLength(4);
    expect(container.querySelector('.madar-spot__art svg')).toBeTruthy();
  });

  it("shows the merchant's photo and colour", () => {
    const { container } = render(
      <MadarSpotlight data={{ title: 'Fast', image: '/laptop.png', bg_color: '#223344', specs }} />
    );
    expect(container.querySelector('.madar-spot__art img')?.getAttribute('src')).toBe('/laptop.png');
    expect((container.querySelector('.madar-spot') as HTMLElement).style.getPropertyValue('--spot-bg')).toBe('#223344');
  });

  it('ignores a colour that is not hex, and renders nothing when empty', () => {
    const { container, rerender } = render(<MadarSpotlight data={{ title: 'x', bg_color: 'red;}' }} />);
    expect((container.querySelector('.madar-spot') as HTMLElement).getAttribute('style')).toBeNull();
    rerender(<MadarSpotlight data={{}} />);
    expect(container.innerHTML).toBe('');
  });
});
