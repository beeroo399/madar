import { memo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { product as productApi } from '@salla.sa/twilight-theme-engine/api/product';
import { ProductsListSkeleton } from '@salla.sa/twilight-components-react';
import { ProductCard } from '../product';

interface CategoryRef {
  id?: number | string;
  id_?: number;
  url?: string;
  name?: string;
}

interface Use {
  label: string;
  category: CategoryRef;
}

/** A budget row; the engine strips the collection prefix (`budgets.label` → `label`). */
interface Budget {
  label?: string;
  max?: number | string | null;
}

export interface MadarFinderProps {
  data: {
    title?: string;
    subtitle?: string;
    budgets?: Budget[];
    position?: number;
    [key: string]: unknown;
  };
}

const SHOW = 4;

/** How many "what is it for" slots the block has (`use1_label`/`use1_category` … `use4_*`). */
const USE_SLOTS = 4;

function firstCategory(value: unknown): CategoryRef | undefined {
  const item = (Array.isArray(value) ? value[0] : value) as CategoryRef | null | undefined;
  return item && item.id ? item : undefined;
}

/** The merchant's filled-in use slots: a label and the category it shops from. */
function readUses(data: Record<string, unknown>): Use[] {
  const uses: Use[] = [];
  for (let slot = 1; slot <= USE_SLOTS; slot++) {
    const label = data[`use${slot}_label`];
    const category = firstCategory(data[`use${slot}_category`]);
    if (typeof label === 'string' && label.trim() && category) uses.push({ label: label.trim(), category });
  }
  return uses;
}

/** The chosen use's products within the chosen budget, best match (dearest within budget) first. */
function Matches({ category, max }: { category: CategoryRef; max?: number }) {
  const { t } = useTranslation();
  const numeric = Number(category.id_ ?? category.id);
  const { data: result, isSuccess, isError } = useQuery(
    productApi.queries.list({
      source: 'categories',
      sourceValue: Number.isFinite(numeric) ? [numeric] : String(category.id),
      perPage: 24,
    })
  );
  if (isError) return null;
  if (!isSuccess) return <ProductsListSkeleton />;
  const items = (result?.items ?? [])
    .filter((item) => item.is_available !== false && (!max || Number(item.price) <= max))
    .sort((a, b) => Number(b.price) - Number(a.price))
    .slice(0, SHOW);
  if (!items.length) {
    return <p className="madar-finder__none">{t('madar.finder.none', 'Nothing in this budget yet. Try a higher one.')}</p>;
  }
  return (
    <div className="madar-finder__grid">
      {items.map((item) => (
        <ProductCard key={item.id} product={item} layout="vertical" />
      ))}
    </div>
  );
}

/**
 * `madar-finder` home block, "help me choose": the shopper picks what the device is for
 * (up to four uses, each one a category the merchant picks) and a budget (a price ceiling, or none),
 * and the block shows the best matching devices from that category.
 * Styling: `04-components/madar.scss` (`.madar-finder`).
 */
export const MadarFinder = memo(function MadarFinder({ data }: MadarFinderProps) {
  const { t } = useTranslation();
  const uses = readUses(data);
  const budgets = (data.budgets ?? []).filter((budget) => budget?.label);
  const [useIndex, setUseIndex] = useState(0);
  const [budgetIndex, setBudgetIndex] = useState(Math.min(1, Math.max(budgets.length - 1, 0)));
  if (!uses.length) return null;

  const use = uses[Math.min(useIndex, uses.length - 1)];
  const { category } = use;
  const budget = budgets[Math.min(budgetIndex, Math.max(budgets.length - 1, 0))];
  const max = Number(budget?.max) > 0 ? Number(budget?.max) : undefined;

  return (
    <div className="container madar-reveal">
      <div className="madar-finder">
        <div className="madar-finder__ask">
          <h2 className="madar-finder__title">{data.title || t('madar.finder.title', 'Help me choose')}</h2>
          {data.subtitle && <p className="madar-finder__sub">{data.subtitle}</p>}
          <fieldset className="madar-finder__group">
            <legend>{t('madar.finder.use', 'What is it for?')}</legend>
            <div className="madar-finder__pills">
              {uses.map((item, index) => (
                <button
                  key={index}
                  type="button"
                  aria-pressed={index === useIndex}
                  className={`madar-pill${index === useIndex ? ' is-active' : ''}`}
                  onClick={() => setUseIndex(index)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </fieldset>
          {budgets.length > 0 && (
            <fieldset className="madar-finder__group">
              <legend>{t('madar.finder.budget', 'Your budget')}</legend>
              <div className="madar-finder__pills">
                {budgets.map((item, index) => (
                  <button
                    key={index}
                    type="button"
                    aria-pressed={index === budgetIndex}
                    className={`madar-pill${index === budgetIndex ? ' is-active' : ''}`}
                    onClick={() => setBudgetIndex(index)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </fieldset>
          )}
          {category.url && (
            <Link to={category.url} className="madar-head__link">
              {t('madar.finder.all', 'See all options')}
            </Link>
          )}
        </div>
        <div className="madar-finder__result" aria-live="polite" key={`${useIndex}-${budgetIndex}`}>
          <Matches category={category} max={max} />
        </div>
      </div>
    </div>
  );
});
