import { memo } from 'react';

interface Feature {
  icon?: string;
  title?: string;
  subtitle?: string;
}

export interface MadarFeaturesProps {
  data: {
    items?: Feature[];
    position?: number;
    [key: string]: unknown;
  };
}

/**
 * `madar-features` home block: an emerald band of store promises (shipping,
 * warranty, instalments…). Styling: `04-components/madar.scss`.
 */
export const MadarFeatures = memo(function MadarFeatures({ data }: MadarFeaturesProps) {
  const items = (data.items ?? []).filter((item) => item?.title);
  if (!items.length) return null;

  return (
    <div className="madar-features madar-reveal">
      <div className="container madar-features__grid">
        {items.map((item, index) => (
          <div key={index} className="madar-feature" style={{ ['--d' as string]: `${index * 0.1}s` }}>
            <span className="madar-feature__icon" aria-hidden="true">
              <i className={item.icon || 'sicon-shipping-fast'} />
            </span>
            <div>
              <strong>{item.title}</strong>
              {item.subtitle && <span>{item.subtitle}</span>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
});
