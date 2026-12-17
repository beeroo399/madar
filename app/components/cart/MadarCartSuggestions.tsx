import { useQuery } from '@tanstack/react-query';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import { cart } from '@salla.sa/twilight-theme-engine/api/cart';
import { product as productApi } from '@salla.sa/twilight-theme-engine/api/product';
import { ProductCard } from '../product';

const SHOW = 3;

/**
 * Madar's "suits your device" row on the cart page (hook slot `cart:items.end`): the
 * store's related products for the first device in the cart, minus what is already in
 * it, so a phone brings its cases and chargers. Uses the cart query the page already
 * loaded. Off with the theme setting `madar_cart_suggestions`; title from
 * `madar_cart_suggestions_title`. Styling: `04-components/madar.scss` (`.madar-suggest`).
 */
export function MadarCartSuggestions() {
  const { t } = useTranslation();
  const { theme } = useTwilight();
  const settings = theme?.settings as Record<string, unknown> | undefined;
  const enabled = settings?.madar_cart_suggestions !== false;

  const { data: cartId } = useQuery({ ...cart.queries.currentId(), enabled });
  const { data: cartData } = useQuery({ ...cart.queries.detail(cartId!), enabled: enabled && cartId != null });
  const items = cartData?.items ?? [];
  const firstId = items[0]?.product_id;
  const inCart = new Set(items.map((item) => Number(item.product_id)));

  const { data: related } = useQuery({
    ...productApi.queries.list({ source: 'related', sourceValue: [Number(firstId)], perPage: 8 }),
    enabled: enabled && !!firstId,
  });
  const picks = (related?.items ?? [])
    .filter((item) => !inCart.has(Number(item.id)) && item.is_available !== false)
    .slice(0, SHOW);
  if (!enabled || !picks.length) return null;

  const title = settings?.madar_cart_suggestions_title;
  return (
    <section className="madar-suggest" aria-labelledby="madar-suggest-title">
      <h2 id="madar-suggest-title" className="madar-suggest__title">
        {typeof title === 'string' && title.trim() ? title : t('madar.cart.suggest', 'Suits your device')}
      </h2>
      <div className="madar-suggest__grid">
        {picks.map((item) => (
          <ProductCard key={item.id} product={item} layout="vertical" />
        ))}
      </div>
    </section>
  );
}
