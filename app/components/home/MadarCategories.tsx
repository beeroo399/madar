import { memo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { category } from '@salla.sa/twilight-theme-engine/api/category';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { getCdnImageUrl } from '@salla.sa/twilight-theme-engine/utils/cdn-image';
import { blockLinkUrl } from '../../lib/blockLink';

interface Category {
  id?: number | string;
  url?: string;
  icon?: string | null;
  image?: string | null;
  name?: string;
}

export interface MadarCategoriesProps {
  data: {
    title?: string;
    all_text?: string;
    all_url?: unknown;
    all_url__type?: string;
    categories?: Category[];
    position?: number;
    [key: string]: unknown;
  };
}

/** Card colours, in order; they repeat after five. */
const CARD_STYLES = ['emerald', 'pink', 'berry', 'olive', 'dark'];

/** How many of the store's categories show when the merchant picked none. */
const MAX_FALLBACK = 8;

/**
 * `madar-categories` home block: the merchant's chosen categories as colour cards
 * that lift and tilt their picture on hover. Styling: `04-components/madar.scss`.
 */
export const MadarCategories = memo(function MadarCategories({ data }: MadarCategoriesProps) {
  const chosen = (data.categories ?? []).filter((cat) => cat?.url && cat?.name);
  // None picked yet (a fresh install, or the editor before the merchant chooses):
  // show the store's own top-level categories so the block is never empty.
  const { data: storeCategories } = useQuery({
    ...category.queries.list(),
    enabled: chosen.length === 0,
  });
  const categories = chosen.length
    ? chosen
    : (storeCategories ?? []).filter((cat) => cat?.url && cat?.name).slice(0, MAX_FALLBACK);
  if (!categories.length) return null;

  const allUrl = blockLinkUrl({ url: data.all_url, url__type: data.all_url__type });
  const showAll = !!data.all_text && !!allUrl && allUrl !== '#';

  return (
    <div className="container madar-reveal">
      {(data.title || showAll) && (
        <div className="madar-head">
          {data.title && <h2 className="madar-head__title">{data.title}</h2>}
          {showAll && (
            <Link to={allUrl} className="madar-head__link">
              {data.all_text}
            </Link>
          )}
        </div>
      )}
      <div className="madar-cats">
        {categories.map((cat, index) => (
          <Link
            key={cat.id ?? cat.url}
            to={cat.url!}
            className={`madar-cat madar-card--${CARD_STYLES[index % CARD_STYLES.length]}`}
            style={{ ['--d' as string]: `${index * 0.08}s` }}
          >
            {cat.image ? (
              <img
                className="madar-cat__img"
                src={getCdnImageUrl(cat.image, { width: 300 }) ?? cat.image}
                alt=""
                width={110}
                height={110}
                loading="lazy"
                decoding="async"
              />
            ) : (
              <i className={`${cat.icon || 'sicon-packed-box'} madar-cat__icon`} aria-hidden="true" />
            )}
            <span className="madar-cat__name">{cat.name}</span>
            <span className="madar-cat__arrow" aria-hidden="true">
              <i className="sicon-arrow-left" />
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
});
