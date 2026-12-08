import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { getCdnImageUrl } from '@salla.sa/twilight-theme-engine/utils/cdn-image';
import { blockLinkUrl } from '../../lib/blockLink';
import { useMotionAllowed } from '../../hooks/useMotionAllowed';

export interface MadarHeroSlide {
  image?: string;
  kicker?: string;
  title?: string;
  description?: string;
  button_text?: string;
  url?: string;
  url__type?: string;
  label?: string;
}

export interface MadarHeroProps {
  data: {
    slides?: MadarHeroSlide[];
    autoplay?: boolean;
    duration?: number | string;
    position?: number;
    [key: string]: unknown;
  };
}

/** Panel colours, in order; they repeat after four slides. */
const PANEL_COLORS = [
  'var(--madar-pink)',
  'var(--madar-emerald)',
  'var(--madar-olive)',
  'var(--madar-berry)',
];

const MAX_SLIDES = 4;

/** Seconds per slide, clamped to 3–12 (5 when unset). */
function slideSeconds(raw: unknown) {
  const n = typeof raw === 'string' ? parseInt(raw, 10) : typeof raw === 'number' ? raw : NaN;
  return Number.isFinite(n) ? Math.min(12, Math.max(3, n)) : 5;
}

/** A device outline shown when a slide has no image yet. */
function DevicePlaceholder() {
  return (
    <svg
      className="madar-hero__img madar-hero__ph"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={0.9}
      strokeLinecap="round"
      aria-hidden="true"
    >
      <rect x="4" y="5" width="16" height="11" rx="1.5" />
      <path d="M2 19h20" />
    </svg>
  );
}

/**
 * `madar-hero` home block: the text of the active slide beside a row of colour
 * panels; the active panel widens, the others shrink, and a progress bar moves
 * the show on. Pauses on hover and when motion is reduced.
 * Styling: `04-components/madar.scss`.
 */
export const MadarHero = memo(function MadarHero({ data }: MadarHeroProps) {
  const slides = (data.slides ?? []).filter(Boolean).slice(0, MAX_SLIDES);
  const count = slides.length;
  const motionAllowed = useMotionAllowed();
  const autoplay = data.autoplay !== false && motionAllowed && count > 1;
  const duration = slideSeconds(data.duration) * 1000;

  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const barRef = useRef<HTMLElement>(null);
  const isFirstBlock = (data.position ?? 0) === 0;

  const go = useCallback((index: number) => setActive(((index % count) + count) % count), [count]);

  // The progress bar runs on a frame loop and writes its own transform through a ref,
  // so the block doesn't re-render 60 times a second.
  useEffect(() => {
    const bar = barRef.current;
    if (!autoplay || paused) {
      if (bar) bar.style.transform = autoplay ? bar.style.transform : 'scaleX(1)';
      return;
    }
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      if (bar) bar.style.transform = `scaleX(${progress})`;
      if (progress >= 1) {
        setActive((current) => (current + 1) % count);
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active, autoplay, paused, duration, count]);

  if (!count) return null;

  return (
    <div
      className="madar-hero"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="container madar-hero__inner">
        <div className="madar-hero__texts">
          {slides.map((slide, index) => {
            const url = blockLinkUrl(slide);
            const Title = isFirstBlock && index === 0 ? 'h2' : 'h3';
            return (
              <div
                key={index}
                className={`madar-hero__text${index === active ? ' is-active' : ''}`}
                aria-hidden={index !== active}
              >
                {slide.kicker && (
                  <p className="madar-hero__kicker">
                    <span className="madar-dot" aria-hidden="true" />
                    {slide.kicker}
                  </p>
                )}
                {slide.title && <Title className="madar-hero__title">{slide.title}</Title>}
                {slide.description && <p className="madar-hero__desc">{slide.description}</p>}
                {slide.button_text && url && (
                  <div className="madar-hero__ctas">
                    {/* Inactive slides are `visibility: hidden`, so their links leave the tab order. */}
                    <Link to={url} className="madar-btn madar-btn--pink">
                      {slide.button_text}
                    </Link>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="madar-hero__media">
          <div className="madar-hero__panels">
            {slides.map((slide, index) => {
              const label = slide.label || slide.title || `${index + 1}`;
              return (
                <button
                  key={index}
                  type="button"
                  className={`madar-hero__panel${index === active ? ' is-active' : ''}`}
                  style={{ ['--panel-bg' as string]: PANEL_COLORS[index % PANEL_COLORS.length] }}
                  aria-label={label}
                  aria-pressed={index === active}
                  onClick={() => go(index)}
                >
                  <span className="madar-hero__ring" aria-hidden="true" />
                  {slide.image ? (
                    <img
                      className="madar-hero__img"
                      src={getCdnImageUrl(slide.image, { width: 900 }) ?? slide.image}
                      alt=""
                      width={900}
                      height={900}
                      loading={isFirstBlock && index === 0 ? 'eager' : 'lazy'}
                      fetchPriority={isFirstBlock && index === 0 ? 'high' : undefined}
                    />
                  ) : (
                    <DevicePlaceholder />
                  )}
                  {slide.label && <span className="madar-hero__label">{slide.label}</span>}
                </button>
              );
            })}
          </div>

          {count > 1 && (
            <div className="madar-hero__progress">
              <span className="madar-hero__num">{`0${active + 1}`}</span>
              <span className="madar-hero__bar" aria-hidden="true">
                <i ref={barRef} />
              </span>
              <span className="madar-hero__num">{`0${count}`}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
});
