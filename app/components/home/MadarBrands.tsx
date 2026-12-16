import { memo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { brand as brandApi } from '@salla.sa/twilight-theme-engine/api/brands';
import { blockLinkUrl } from '../../lib/blockLink';

interface BrandItem {
  id?: number | string;
  name?: string;
  logo?: string | null;
  url?: string;
}

export interface MadarBrandsProps {
  data: {
    title?: string;
    all_text?: string;
    brands?: BrandItem[];
    position?: number;
    [key: string]: unknown;
  };
}

const MAX_BRANDS = 12;

/**
 * `madar-brands` home block: "shop by brand" tiles with each brand's logo (its name
 * when there is no logo). The merchant picks the brands; with none picked the
 * store's own brands show. Styling: `04-components/madar.scss` (`.madar-brands`).
 */
export const MadarBrands = memo(function MadarBrands({ data }: MadarBrandsProps) {
  const chosen = (data.brands ?? []).filter((item) => item?.url && item?.name);
  const { data: storeBrands } = useQuery({ ...brandApi.queries.list(), enabled: chosen.length === 0 });
  const brands: BrandItem[] = (chosen.length ? chosen : (storeBrands?.items ?? []))
    .filter((item) => item?.url && item?.name)
    .slice(0, MAX_BRANDS);
  if (!brands.length) return null;
  const allUrl = blockLinkUrl({ url__type: 'brands_link' });

  return (
    <div className="container madar-reveal">
      <div className="madar-head">
        {data.title && <h2 className="madar-head__title">{data.title}</h2>}
        {data.all_text && allUrl && (
          <Link to={allUrl} className="madar-head__link">
            {data.all_text}
          </Link>
        )}
      </div>
      <ul className="madar-brands">
        {brands.map((item) => (
          <li key={String(item.id ?? item.name)}>
            <Link to={item.url!} className="madar-brands__tile">
              {item.logo ? <img src={item.logo} alt={item.name} loading="lazy" /> : <span>{item.name}</span>}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
});
