import { memo, useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { useMoney } from '@salla.sa/twilight-theme-engine/hooks/useMoney';
import { product as productApi } from '@salla.sa/twilight-theme-engine/api/product';
import type { Product } from '@salla.sa/twilight-theme-engine/types';
import { useHydrated } from '../../hooks/useHydrated';
import { parseSpecs } from '../../lib/specs';

interface Picked {
  id?: number | string;
}

export interface MadarDealProps {
  data: {
    kicker?: string;
    title?: string;
    button_text?: string;
    products?: Picked[];
    position?: number;
    [key: string]: unknown;
  };
}

/** Milliseconds left until the discount ends, or until midnight when it has no end date. */
function msLeft(endsAt: string | undefined, now: number) {
  const end = endsAt ? Date.parse(endsAt.replace(' ', 'T')) : NaN;
  if (Number.isFinite(end) && end > now) return end - now;
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  return midnight.getTime() - now;
}

const pad = (n: number) => String(n).padStart(2, '0');

/** The live countdown; renders nothing on the server so the clock never mismatches. */
function Countdown({ endsAt }: { endsAt?: string }) {
  const { t } = useTranslation();
  const hydrated = useHydrated();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  if (!hydrated) return <div className="madar-deal__clock" aria-hidden="true" />;

  const left = Math.floor(msLeft(endsAt, now) / 1000);
  const parts = [
    { value: Math.floor(left / 3600), label: t('madar.deal.hours', 'Hours') },
    { value: Math.floor((left % 3600) / 60), label: t('madar.deal.minutes', 'Minutes') },
    { value: left % 60, label: t('madar.deal.seconds', 'Seconds') },
  ];
  return (
    <div className="madar-deal__clock" role="timer" aria-label={t('madar.deal.ends_in', 'Ends in')}>
      {parts.map((part) => (
        <span key={part.label} className="madar-deal__unit">
          <strong>{pad(part.value)}</strong>
          <small>{part.label}</small>
        </span>
      ))}
    </div>
  );
}

/**
 * `madar-deal` home block: one device on offer with a live countdown to the end of its
 * discount (`discount_ends`), or to midnight when the discount has no end date.
 * The merchant picks the product; with none picked the store's first offer shows.
 * Styling: `04-components/madar.scss` (`.madar-deal`).
 */
export const MadarDeal = memo(function MadarDeal({ data }: MadarDealProps) {
  const { t } = useTranslation();
  const { format } = useMoney();
  const picked = (data.products ?? [])
    .map((item) => Number(item?.id))
    .filter((id) => Number.isFinite(id))
    .slice(0, 1);

  const { data: result, isError } = useQuery(
    productApi.queries.list(
      picked.length ? { source: 'selected', sourceValue: picked, perPage: 1 } : { source: 'offers', perPage: 1 }
    )
  );
  const item: Product | undefined = result?.items?.[0];
  if (isError || !item) return null;

  const onSale = item.is_on_sale && Number(item.regular_price) > Number(item.price);
  const percent = onSale ? Math.round((1 - Number(item.price) / Number(item.regular_price)) * 100) : 0;
  const specs = parseSpecs(item.subtitle, 3);

  return (
    <div className="container madar-reveal">
      <div className="madar-deal">
        <div className="madar-deal__text">
          <span className="madar-deal__kicker">
            <span className="madar-dot" aria-hidden="true" /> {data.kicker || t('madar.deal.kicker', 'Deal of the day')}
          </span>
          <h2 className="madar-deal__title">{data.title || item.name}</h2>
          {data.title && <p className="madar-deal__name">{item.name}</p>}
          {specs.length > 0 && (
            <ul className="madar-spec-chips madar-spec-chips--dark">
              {specs.map((spec, index) => (
                <li key={index}>{spec.value}</li>
              ))}
            </ul>
          )}
          <div className="madar-deal__price">
            <strong>{format(Number(item.price))}</strong>
            {onSale && <del>{format(Number(item.regular_price))}</del>}
            {percent > 0 && <span className="madar-deal__off">-{percent}%</span>}
          </div>
          <Countdown endsAt={item.discount_ends} />
          <Link to={item.url} className="madar-btn madar-btn--cta">
            {data.button_text || t('madar.deal.cta', 'Grab the deal')}
          </Link>
        </div>
        <div className="madar-deal__media">
          {item.image?.url && <img src={item.image.url} alt={item.image.alt || item.name} loading="lazy" />}
        </div>
      </div>
    </div>
  );
});
