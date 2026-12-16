import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { blockLinkUrl } from '../../lib/blockLink';

/** Madar v2 palette defaults: navy, bronze, slate blue and cream. */
export const MADAR_DEFAULTS = {
  madar_color_dark: '#152840',
  madar_color_accent: '#B67A42',
  madar_color_cta: '#9C6533',
  madar_color_price: '#8F5A2B',
  madar_color_slate: '#647789',
  madar_color_cream: '#F0D5AF',
  madar_color_bg: '#FAF6EF',
} as const;

const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i;

/** A merchant colour setting, or the default when it is empty or not a hex colour. */
function colorSetting(settings: Record<string, unknown> | undefined, id: keyof typeof MADAR_DEFAULTS) {
  const value = settings?.[id];
  return typeof value === 'string' && HEX.test(value.trim()) ? value.trim() : MADAR_DEFAULTS[id];
}

/**
 * The Madar palette as CSS variables on `:root`, read from the theme settings
 * (twilight.json `madar_color_*`). Rendered in the server HTML so the first paint
 * already has the merchant's colours.
 */
export function MadarVars() {
  const { theme } = useTwilight();
  const settings = theme?.settings as Record<string, unknown> | undefined;
  // Madar's button colour and navy replace the store's own brand colour (which the
  // engine writes inline on <html>, hence !important) unless the merchant turns it off.
  // Buttons use the deep bronze with white text: the lighter bronze fails 4.5:1 contrast.
  const brand =
    settings?.madar_brand_palette === false
      ? ''
      : ':root{' +
        '--color-primary:var(--madar-cta)!important;' +
        '--color-primary-dark:var(--madar-price)!important;' +
        '--color-primary-light:color-mix(in srgb,var(--madar-accent) 55%,#fff)!important;' +
        '--color-secondary:var(--madar-accent)!important;' +
        '--color-title:var(--madar-dark)!important;' +
        '--color-primary-reverse:#FFFFFF!important;' +
        '--color-text-reverse:#FFFFFF!important;' +
        '--color-reverse-text:#FFFFFF!important;' +
        '}';
  const css =
    ':root{' +
    (Object.keys(MADAR_DEFAULTS) as (keyof typeof MADAR_DEFAULTS)[])
      .map((id) => `--madar-${id.replace('madar_color_', '')}:${colorSetting(settings, id)};`)
      .join('') +
    '}' +
    brand;
  return <style id="madar-vars" dangerouslySetInnerHTML={{ __html: css }} />;
}

/** How many times the text repeats in one half of the moving strip, so it always fills the width. */
const MARQUEE_REPEAT = 6;

/**
 * The announcement strip above the header (`madar_announcement`, `madar_announcement_url`).
 * Scrolls as a ticker unless `madar_announcement_motion` is off or the shopper asked
 * for reduced motion (madar.scss); the screen reader reads the text once.
 */
export function MadarAnnouncement() {
  const { theme } = useTwilight();
  const settings = theme?.settings as Record<string, unknown> | undefined;
  const text = settings?.madar_announcement;
  if (typeof text !== 'string' || !text.trim()) return null;

  const moving = settings?.madar_announcement_motion !== false;
  const rawUrl = settings?.madar_announcement_url;
  const url =
    typeof rawUrl === 'string'
      ? rawUrl.trim()
      : blockLinkUrl(rawUrl as { url?: unknown; url__type?: unknown } | undefined);

  const half = (copy: number) => (
    <span className="madar-announce__group" aria-hidden={copy > 0 ? true : undefined}>
      {Array.from({ length: MARQUEE_REPEAT }, (_, i) => (
        <span
          key={i}
          className="madar-announce__item"
          aria-hidden={copy === 0 && i > 0 ? true : undefined}
        >
          {text}
        </span>
      ))}
    </span>
  );

  const content = moving ? (
    <span className="madar-announce__track">
      {half(0)}
      {half(1)}
    </span>
  ) : (
    <span className="madar-announce__static">{text}</span>
  );

  return (
    <div className={`madar-announce${moving ? ' is-moving' : ''}`}>
      {url && url !== '#' ? (
        <Link to={url} className="madar-announce__inner">
          {content}
        </Link>
      ) : (
        <p className="madar-announce__inner">{content}</p>
      )}
    </div>
  );
}

/** Whether the merchant left the scroll-reveal motion on (`madar_motion`, on by default). */
export function useMadarMotion() {
  const { theme } = useTwilight();
  return (theme?.settings as Record<string, unknown> | undefined)?.madar_motion !== false;
}
