import { useEffect, useMemo, useRef, useState, type ComponentProps } from 'react';
import { createPortal } from 'react-dom';
import { ProductCard as EngineProductCard } from '@salla.sa/twilight-theme-engine/product';
import { useWishlist } from '@salla.sa/twilight-theme-engine/hooks/useWishlist';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { registerNativeBookingHook } from '../../lib/nativeBooking';
import { withImageFallback } from '../../lib/productImage';
import { withPriceDash } from '../../lib/priceDash';
import { useShowPriceAsDash } from './PriceAmount';
import { WishlistHeartButton } from './WishlistHeartButton';
import { useCompare } from '../../hooks/useCompare';
import { parseSpecs, looksLikeSpecs } from '../../lib/specs';

type ProductCardProps = ComponentProps<typeof EngineProductCard>;

/**
 * Thin wrapper over the engine `ProductCard`.
 *
 * After mount (and whenever the lazily-hydrated bits appear):
 *  - sets `display: none` inline on a vertical card's own image-corner
 *    wishlist button (a plain style mutation on an existing node — safe,
 *    unlike moving it; see below), and portals a theme-owned wishlist button
 *    into `.s-product-card-content-footer` instead. Hiding it inline rather
 *    than only through `04-components/product.scss` keeps this component
 *    correct on its own — that stylesheet's rule hides it too, from the
 *    first paint.
 *  - The engine's button is a React-owned node; physically moving it there
 *    with `appendChild` (the previous approach) left React still tracking it
 *    as a child of the image container, so on unmount (e.g. navigating away)
 *    React tried to `removeChild` it from a parent it was no longer inside,
 *    throwing `NotFoundError`. A portal keeps this button fully React-managed
 *    at its real DOM location instead.
 *  - sets `loader-position="center"` on the add-to-cart button (grid + list).
 * A product with no photo shows the theme's placeholder, as the Twig card does
 * (the engine `Image` renders nothing without a `src`).
 * Inside the Salla app, a booking product's "Book now" fires `mobile::booking.open`
 * instead of opening the booking page (`lib/nativeBooking.ts`).
 * Styling: `04-components/product.scss`.
 */
export function ProductCard(props: ProductCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [footerEl, setFooterEl] = useState<HTMLElement | null>(null);
  const [mainEl, setMainEl] = useState<HTMLElement | null>(null);
  const showPriceAsDash = useShowPriceAsDash();
  const { product, isPlaceholder } = useMemo(() => {
    const withImage = withImageFallback(props.product);
    return { ...withImage, product: withPriceDash(withImage.product, showPriceAsDash) };
  }, [props.product, showPriceAsDash]);

  useEffect(() => {
    registerNativeBookingHook();
    const root = ref.current;
    if (!root) return;

    const sync = () => {
      root.querySelectorAll<HTMLElement>('salla-add-product-button').forEach((el) => {
        // engine ships the card button fill="outline"; make it solid + centre its spinner
        el.setAttribute('fill', 'solid');
        el.setAttribute('loader-position', 'center');
      });

      const vertical = root.querySelector<HTMLElement>('.s-product-card-vertical');
      if (!vertical) return;

      const originalWishlistBtn = vertical.querySelector<HTMLElement>(
        '.s-product-card-image .s-product-card-wishlist-btn'
      );
      if (originalWishlistBtn) originalWishlistBtn.style.display = 'none';

      setFooterEl(vertical.querySelector<HTMLElement>('.s-product-card-content-footer'));
      setMainEl(vertical.querySelector<HTMLElement>('.s-product-card-content-main'));
    };

    sync();
    const observer = new MutationObserver(sync);
    observer.observe(root, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);

  // Madar: a subtitle written as specs ("البطارية: ٤٠ ساعة | ١٤ إنش") shows as chips
  // instead of a line of text (lib/specs.ts); a plain sentence stays as the engine draws it.
  const specs = looksLikeSpecs(props.product.subtitle) ? parseSpecs(props.product.subtitle, 3) : [];

  return (
    <div
      ref={ref}
      style={{ display: 'contents' }}
      data-image-placeholder={isPlaceholder ? 'true' : undefined}
      data-madar-specs={specs.length ? 'true' : undefined}
    >
      <EngineProductCard {...props} product={product} />
      {mainEl &&
        specs.length > 0 &&
        createPortal(
          <ul className="madar-spec-chips">
            {specs.map((spec, index) => (
              <li key={index}>{spec.value}</li>
            ))}
          </ul>,
          mainEl
        )}
      {footerEl &&
        createPortal(
          <>
            {/* List responses send the id as a numeric string; the wishlist holds numbers. */}
            <FooterWishlistButton productId={Number(props.product.id)} />
            <FooterCompareButton
              id={Number(props.product.id)}
              name={props.product.name}
              image={props.product.image?.url}
              url={props.product.url}
            />
          </>,
          footerEl
        )}
    </div>
  );
}

/** Same button the engine renders for `horizontal`/`fullImage` layouts
 * (`ProductCardContent`, theme-engine) — reused here for `vertical`, which
 * the engine only ever places in the image corner. */
function FooterWishlistButton({ productId }: { productId: number }) {
  const { t } = useTranslation();
  const wishlist = useWishlist();
  const inWishlist = wishlist.has(productId);

  return (
    <WishlistHeartButton
      productId={productId}
      ariaLabel={t('pages.wishlist.toggle', 'Add or remove to wishlist')}
      pressed={inWishlist}
      className={`s-product-card-wishlist-btn animated ${inWishlist ? 's-product-card-wishlist-added pulse-anime' : 'not-added un-favorited'}`}
      onClick={() => wishlist.toggle(productId)}
    />
  );
}

/** Madar's "+ قارن" toggle: adds the device to the compare tray (hooks/useCompare.ts). */
function FooterCompareButton({ id, name, image, url }: { id: number; name: string; image?: string; url?: string }) {
  const { t } = useTranslation();
  const compare = useCompare();
  const added = compare.has(id);
  return (
    <button
      type="button"
      className={`madar-compare-btn${added ? ' is-added' : ''}`}
      aria-pressed={added}
      aria-label={t('madar.compare.toggle', 'Add or remove from compare') + ': ' + name}
      title={added ? t('madar.compare.added', 'In compare') : t('madar.compare.add', 'Compare')}
      onClick={() => compare.toggle({ id, name, image, url })}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <path d="M8 4v16M16 4v16M4 8h8M12 16h8" />
      </svg>
    </button>
  );
}
