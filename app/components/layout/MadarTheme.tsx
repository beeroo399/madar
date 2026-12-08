import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { blockLinkUrl } from '../../lib/blockLink';

/** Madar palette defaults (the bird palette the theme was designed with). */
export const MADAR_DEFAULTS = {
  madar_color_dark: '#102B30',
  madar_color_pink: '#F44A88',
  madar_color_berry: '#BE3A6B',
  madar_color_emerald: '#037356',
  madar_color_olive: '#B5BC66',
  madar_color_bg: '#F6F7EC',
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
  // Madar's pink and dark replace the store's own brand colour (which the engine
  // writes inline on <html>, hence !important) unless the merchant turns it off.
  const brand =
    settings?.madar_brand_palette === false
      ? ''
      : ':root{' +
        '--color-primary:var(--madar-pink)!important;' +
        '--color-primary-dark:var(--madar-berry)!important;' +
        '--color-primary-light:color-mix(in srgb,var(--madar-pink) 70%,#fff)!important;' +
        '--color-secondary:var(--madar-pink)!important;' +
        '--color-title:var(--madar-dark)!important;' +
        '--color-primary-reverse:var(--madar-dark)!important;' +
        '--color-text-reverse:var(--madar-dark)!important;' +
        '--color-reverse-text:var(--madar-dark)!important;' +
        '}';
  const css =
    ':root{' +
    `--madar-dark:${colorSetting(settings, 'madar_color_dark')};` +
    `--madar-pink:${colorSetting(settings, 'madar_color_pink')};` +
    `--madar-berry:${colorSetting(settings, 'madar_color_berry')};` +
    `--madar-emerald:${colorSetting(settings, 'madar_color_emerald')};` +
    `--madar-olive:${colorSetting(settings, 'madar_color_olive')};` +
    `--madar-bg:${colorSetting(settings, 'madar_color_bg')};` +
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
