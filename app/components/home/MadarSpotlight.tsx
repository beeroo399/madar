import { memo } from 'react';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { blockLinkUrl } from '../../lib/blockLink';

interface SpotSpec {
  value?: string;
  label?: string;
}

export interface MadarSpotlightProps {
  data: {
    image?: string | null;
    kicker?: string;
    title?: string;
    button_text?: string;
    url?: unknown;
    url__type?: string;
    bg_color?: string;
    specs?: SpotSpec[];
    position?: number;
    [key: string]: unknown;
  };
}

const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;

/** Line drawing of a laptop, shown when the merchant uploads no product picture. */
function DeviceArt() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth=".7" aria-hidden="true">
      <rect x="4" y="5" width="16" height="11" rx="1.5" />
      <path d="M2 19h20" />
    </svg>
  );
}

/**
 * `madar-spotlight` home block: one device's headline specs floating around its picture
 * on a coloured panel (slate by default, `bg_color` to change it). The merchant uploads a
 * product photo (transparent PNG works best); without one a line drawing stands in.
 * On narrow screens the specs drop into a two-column grid under the picture.
 * Styling: `04-components/madar.scss` (`.madar-spot`).
 */
export const MadarSpotlight = memo(function MadarSpotlight({ data }: MadarSpotlightProps) {
  const specs = (data.specs ?? []).filter((spec) => spec?.value).slice(0, 4);
  const url = blockLinkUrl({ url: data.url, url__type: data.url__type });
  const bg = typeof data.bg_color === 'string' && HEX.test(data.bg_color) ? data.bg_color : undefined;
  if (!data.title && !specs.length) return null;

  return (
    <div className="container madar-reveal">
      <div className="madar-spot" style={bg ? { ['--spot-bg' as string]: bg } : undefined}>
        <div className="madar-spot__text">
          {data.kicker && <span className="madar-spot__kicker">{data.kicker}</span>}
          {data.title && <h2 className="madar-spot__title">{data.title}</h2>}
          {data.button_text && url && url !== '#' && (
            <Link to={url} className="madar-btn madar-btn--cta">
              {data.button_text}
            </Link>
          )}
        </div>
        <div className="madar-spot__stage">
          <div className="madar-spot__art">
            {data.image ? <img src={data.image} alt={data.title || ''} loading="lazy" /> : <DeviceArt />}
          </div>
          {specs.map((spec, index) => (
            <div key={index} className={`madar-spot__call madar-spot__call--${index + 1}`}>
              <strong>{spec.value}</strong>
              {spec.label && <span>{spec.label}</span>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
});
