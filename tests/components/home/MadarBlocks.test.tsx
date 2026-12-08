import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render } from '@testing-library/react';
import { MadarHero } from '../../../app/components/home/MadarHero';
import { MadarCategories } from '../../../app/components/home/MadarCategories';
import { MadarFeatures } from '../../../app/components/home/MadarFeatures';

vi.mock('@salla.sa/twilight-theme-engine/common', () => ({
  Link: ({ to, children, className }: { to: string; children?: React.ReactNode; className?: string }) => (
    <a href={to} className={className}>
      {children}
    </a>
  ),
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
    expect(cards[0].className).toContain('madar-card--emerald');
    expect(cards[1].className).toContain('madar-card--pink');
  });

  it('renders nothing without categories', () => {
    const { container } = render(<MadarCategories data={{ categories: [] }} />);
    expect(container.innerHTML).toBe('');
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
