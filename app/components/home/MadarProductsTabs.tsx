import { memo, useId, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { product } from '@salla.sa/twilight-theme-engine/api/product';
import { ProductsListSkeleton } from '@salla.sa/twilight-components-react';
import { ProductCard } from '../product';
import { blockLimit } from '../../lib/blockLimit';

interface Category {
  id?: number | string;
  /** The raw numeric id; `id` can be a hashed string ("xzjvNQ"). */
  id_?: number;
  name?: string;
}

export interface MadarProductsTabsProps {
  data: {
    title?: string;
    all_tab?: string;
    categories?: Category[];
    limit?: number | string;
    position?: number;
    [key: string]: unknown;
  };
}

interface Tab {
  key: string;
  label: string;
  categoryId?: number | string;
}

/** One tab's products: the latest products, or one category's. */
function TabProducts({ categoryId, limit }: { categoryId?: number | string; limit: number }) {
  const { data: result, isSuccess, isError } = useQuery(
    product.queries.list(
      categoryId
        ? {
            source: 'categories',
            sourceValue: typeof categoryId === 'number' ? [categoryId] : categoryId,
            perPage: limit,
          }
        : { source: 'latest', perPage: limit }
    )
  );
  if (isError) return null;
  if (!isSuccess) return <ProductsListSkeleton />;
  const items = result?.items?.slice(0, limit) ?? [];
  if (!items.length) return null;
  return (
    <div className="madar-tabs__grid">
      {items.map((item) => (
        <ProductCard key={item.id} product={item} layout="vertical" />
      ))}
    </div>
  );
}

/**
 * `madar-products-tabs` home block: pill tabs, the latest products first, then one
 * tab per category the merchant picked. A tab's products load when it is opened.
 * Styling: `04-components/madar.scss`.
 */
export const MadarProductsTabs = memo(function MadarProductsTabs({ data }: MadarProductsTabsProps) {
  const { t } = useTranslation();
  const baseId = useId();
  const limit = blockLimit(data.limit) ?? 8;

  const tabs: Tab[] = [
    { key: 'all', label: data.all_tab || t('blocks.home.madar_all', 'All') },
    ...(data.categories ?? [])
      .filter((cat) => cat?.id && cat?.name)
      .slice(0, 5)
      .map((cat) => {
        // Prefer the numeric id; a hashed `id` is passed through as the API sent it.
        const numeric = Number(cat.id_ ?? cat.id);
        return {
          key: String(cat.id),
          label: cat.name!,
          categoryId: Number.isFinite(numeric) ? numeric : String(cat.id),
        };
      }),
  ];
  const [active, setActive] = useState(tabs[0].key);
  const current = tabs.find((tab) => tab.key === active) ?? tabs[0];

  return (
    <div className="container madar-tabs madar-reveal">
      <div className="madar-head">
        {data.title && <h2 className="madar-head__title">{data.title}</h2>}
        {tabs.length > 1 && (
          <div className="madar-tabs__nav hide-scroll" role="tablist">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                id={`${baseId}-tab-${tab.key}`}
                type="button"
                role="tab"
                aria-selected={tab.key === current.key}
                aria-controls={`${baseId}-panel`}
                className={`madar-pill${tab.key === current.key ? ' is-active' : ''}`}
                onClick={() => setActive(tab.key)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}
      </div>
      <div
        id={`${baseId}-panel`}
        role="tabpanel"
        aria-labelledby={`${baseId}-tab-${current.key}`}
        key={current.key}
        className="madar-tabs__panel"
      >
        <TabProducts categoryId={current.categoryId} limit={limit} />
      </div>
    </div>
  );
});
