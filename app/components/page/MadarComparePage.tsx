import { useState, type ReactNode } from 'react';
import { useQueries } from '@tanstack/react-query';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { useMoney } from '@salla.sa/twilight-theme-engine/hooks/useMoney';
import { product as productApi } from '@salla.sa/twilight-theme-engine/api/product';
import type { Product } from '@salla.sa/twilight-theme-engine/types';
import { useCompare } from '../../hooks/useCompare';
import { useHydrated } from '../../hooks/useHydrated';
import { parseSpecs } from '../../lib/specs';

interface Row {
  key: string;
  label: string;
  /** Plain text per device, used to find the rows that differ. */
  texts: string[];
  cells: ReactNode[];
}

/**
 * Madar's compare page (`/compare`): the devices in the shopper's compare list side
 * by side. Rows: price, brand, category, rating, availability, weight, then every spec
 * the merchant wrote in the subtitles ("الشاشة: ١٤ إنش | البطارية: ١٨ ساعة"),
 * lined up by label. "Show differences only" hides rows where all devices agree.
 * Styling: `04-components/madar.scss` (`.madar-compare`).
 */
export function MadarComparePage() {
  const { t } = useTranslation();
  const { format } = useMoney();
  const hydrated = useHydrated();
  const { items, remove, clear } = useCompare();
  const [diffOnly, setDiffOnly] = useState(false);

  const results = useQueries({
    queries: items.map((item) => productApi.queries.detail(String(item.id))),
  });
  const products = results.map((result) => result.data ?? null).filter(Boolean) as Product[];
  const loading = results.some((result) => result.isPending);

  if (!hydrated) return <div className="container madar-compare" />;

  if (items.length < 2) {
    return (
      <div className="container madar-compare">
        <h1 className="madar-compare__title">{t('madar.compare.title', 'Compare devices')}</h1>
        <div className="madar-compare__empty">
          <p>{t('madar.compare.empty', 'Add at least two devices with the compare button on any product card.')}</p>
          <Link to="/" className="madar-btn madar-btn--cta">
            {t('pages.cart.continue_shopping', 'Continue shopping')}
          </Link>
        </div>
      </div>
    );
  }

  const text = (value: unknown) => (value === null || value === undefined || value === '' ? '—' : String(value));
  const row = (key: string, label: string, values: unknown[], cells?: ReactNode[]): Row => {
    const texts = values.map(text);
    return { key, label, texts, cells: cells ?? texts };
  };

  const rows: Row[] = [
    row(
      'price',
      t('madar.compare.price', 'Price'),
      products.map((p) => p.price),
      products.map((p) => <strong className="madar-compare__price">{format(Number(p.price))}</strong>)
    ),
    row('brand', t('madar.compare.brand', 'Brand'), products.map((p) => p.brand?.name)),
    row('category', t('madar.compare.category', 'Category'), products.map((p) => p.category?.name)),
    row(
      'rating',
      t('madar.compare.rating', 'Rating'),
      products.map((p) => (p.rating?.stars ? `${p.rating.stars} / 5` : null))
    ),
    row(
      'stock',
      t('madar.compare.availability', 'Availability'),
      products.map((p) =>
        p.is_out_of_stock ? t('pages.products.out_of_stock', 'Out of stock') : t('madar.compare.in_stock', 'In stock')
      )
    ),
    row('weight', t('madar.compare.weight', 'Weight'), products.map((p) => p.weight)),
  ];

  // Spec rows, in the order they first appear; unlabelled specs share one "features" row.
  const specLists = products.map((p) => parseSpecs(p.subtitle, 12));
  const labels: string[] = [];
  specLists.forEach((specs) =>
    specs.forEach((spec) => spec.label && !labels.includes(spec.label) && labels.push(spec.label))
  );
  labels.forEach((label) =>
    rows.push(row(`spec-${label}`, label, specLists.map((specs) => specs.find((s) => s.label === label)?.value)))
  );
  if (specLists.some((specs) => specs.some((s) => !s.label))) {
    rows.push(
      row(
        'features',
        t('madar.compare.features', 'Features'),
        specLists.map((specs) =>
          specs
            .filter((s) => !s.label)
            .map((s) => s.value)
            .join('، ')
        )
      )
    );
  }

  const differs = (r: Row) => new Set(r.texts).size > 1;
  const shown = diffOnly ? rows.filter(differs) : rows;
  const columns = { ['--cols' as string]: products.length };

  return (
    <div className="container madar-compare">
      <div className="madar-compare__head">
        <h1 className="madar-compare__title">{t('madar.compare.title', 'Compare devices')}</h1>
        <div className="madar-compare__tools">
          <label className="madar-switch">
            <input type="checkbox" checked={diffOnly} onChange={(e) => setDiffOnly(e.target.checked)} />
            <span>{t('madar.compare.diff_only', 'Show differences only')}</span>
          </label>
          <button type="button" className="madar-tray__clear" onClick={clear}>
            {t('madar.compare.clear', 'Clear')}
          </button>
        </div>
      </div>

      {loading && !products.length ? (
        <p className="madar-compare__loading">{t('madar.compare.loading', 'Loading…')}</p>
      ) : (
        <div className="madar-compare__table" role="table" style={columns}>
          <div className="madar-compare__row madar-compare__row--devices" role="row">
            <span role="columnheader" className="madar-compare__label" />
            {products.map((p) => (
              <div key={p.id} role="columnheader" className="madar-compare__device">
                <button
                  type="button"
                  className="madar-tray__remove"
                  aria-label={t('madar.compare.remove', 'Remove') + ': ' + p.name}
                  onClick={() => remove(Number(p.id))}
                >
                  ×
                </button>
                {p.image?.url && <img src={p.image.url} alt={p.image.alt || p.name} loading="lazy" />}
                <Link to={p.url} className="madar-compare__name">
                  {p.name}
                </Link>
                <Link to={p.url} className="madar-btn madar-btn--cta madar-compare__buy">
                  {t('madar.compare.view', 'View device')}
                </Link>
              </div>
            ))}
          </div>
          {shown.map((r) => (
            <div key={r.key} role="row" className={`madar-compare__row${differs(r) ? ' is-different' : ''}`}>
              <span role="rowheader" className="madar-compare__label">
                {r.label}
              </span>
              {r.cells.map((cell, index) => (
                <span key={index} role="cell" className="madar-compare__cell">
                  {cell}
                </span>
              ))}
            </div>
          ))}
          {diffOnly && !shown.length && (
            <p className="madar-compare__same">{t('madar.compare.no_diff', 'These devices match in everything listed.')}</p>
          )}
        </div>
      )}
    </div>
  );
}
