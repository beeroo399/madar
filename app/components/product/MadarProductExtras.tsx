import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import type { Product } from '@salla.sa/twilight-theme-engine/types';
import { useCompare } from '../../hooks/useCompare';
import { looksLikeSpecs, parseSpecs } from '../../lib/specs';

type Settings = Record<string, unknown> | undefined;

/** A badge's text from the theme settings; an empty value hides that badge. */
function badgeText(settings: Settings, id: string, fallback: string) {
  const value = settings?.[id];
  if (value === undefined || value === null) return fallback;
  return typeof value === 'string' ? value.trim() : '';
}

const ICONS = {
  warranty: <path d="M12 3 4 6v6c0 4.5 3.4 8.2 8 9 4.6-.8 8-4.5 8-9V6l-8-3Zm-3 9 2 2 4-4" />,
  delivery: <path d="M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm10 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" />,
  installments: <path d="M3 6h18v12H3zM3 10h18M7 15h4" />,
};

/**
 * Madar's extras under the product's add-to-cart form:
 * - the device's headline specs as cards, when the subtitle is written as specs
 *   ("البطارية: ٤٠ ساعة | الشاشة: ١٤ إنش", see lib/specs.ts);
 * - trust badges (warranty, delivery, installments) whose text the merchant sets in the
 *   theme settings (`madar_badge_*`; an empty text hides a badge, `madar_product_badges` off hides all);
 * - an "add to compare" toggle that feeds the compare tray.
 * Styling: `04-components/madar.scss` (`.madar-pdp`).
 */
export function MadarProductExtras({ product }: { product: Product }) {
  const { t } = useTranslation();
  const { theme } = useTwilight();
  const settings = theme?.settings as Settings;
  const compare = useCompare();
  const id = Number(product.id);
  const added = compare.has(id);

  const specs = looksLikeSpecs(product.subtitle) ? parseSpecs(product.subtitle, 4) : [];
  const badges =
    settings?.madar_product_badges === false
      ? []
      : (
          [
            ['warranty', badgeText(settings, 'madar_badge_warranty', 'ضمان الوكيل')],
            ['delivery', badgeText(settings, 'madar_badge_delivery', 'توصيل سريع لكل المناطق')],
            ['installments', badgeText(settings, 'madar_badge_installments', 'قسّطها على ٤ دفعات بدون فوائد')],
          ] as const
        ).filter(([, text]) => text);

  return (
    <div className="madar-pdp">
      {specs.length > 0 && (
        <ul className="madar-pdp__specs">
          {specs.map((spec, index) => (
            <li key={index}>
              <strong>{spec.value}</strong>
              {spec.label && <span>{spec.label}</span>}
            </li>
          ))}
        </ul>
      )}
      {badges.length > 0 && (
        <ul className="madar-pdp__badges">
          {badges.map(([key, text]) => (
            <li key={key}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                {ICONS[key]}
              </svg>
              <span>{text}</span>
            </li>
          ))}
        </ul>
      )}
      <button
        type="button"
        className={`madar-pdp__compare${added ? ' is-added' : ''}`}
        aria-pressed={added}
        onClick={() => compare.toggle({ id, name: product.name, image: product.image?.url, url: product.url })}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M8 4v16M16 4v16M4 8h8M12 16h8" />
        </svg>
        {added ? t('madar.compare.added', 'In compare') : t('madar.compare.add_device', 'Add to compare')}
      </button>
    </div>
  );
}
