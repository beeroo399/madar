import { useRouterState } from "@tanstack/react-router";
import { Link } from "@salla.sa/twilight-theme-engine/common";
import { useTranslation } from "@salla.sa/twilight-theme-engine/i18n";
import { useCompare, COMPARE_MAX } from "../../hooks/useCompare";

/**
 * Madar's sticky compare tray: shows once the shopper adds a device with "+ قارن"
 * (ProductCard), up to three, with a button to the compare page. Hidden on the compare
 * page itself. Sits above the mobile bottom bar (`--twilight-bottom-inset`).
 * Styling: `04-components/madar.scss` (`.madar-tray`).
 */
export function MadarCompareTray() {
  const { t } = useTranslation();
  const { items, remove, clear } = useCompare();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  if (!items.length || /\/compare\/?$/.test(pathname)) return null;

  return (
    <>
      {/* Keeps the end of the page (footer) from hiding under the fixed tray. */}
      <div className="madar-tray-spacer" aria-hidden="true" />
      <aside
        className="madar-tray"
        aria-label={t("madar.compare.tray", "Compare devices")}
      >
        <div className="container madar-tray__inner">
          <strong className="madar-tray__title">
            {t("madar.compare.tray", "Compare devices")}{" "}
            <span>
              {items.length}/{COMPARE_MAX}
            </span>
          </strong>
          <ul className="madar-tray__items">
            {items.map((item) => (
              <li key={item.id} className="madar-tray__item">
                {item.image && (
                  <img
                    src={item.image}
                    alt=""
                    width={40}
                    height={40}
                    loading="lazy"
                  />
                )}
                <span className="madar-tray__name">{item.name}</span>
                <button
                  type="button"
                  className="madar-tray__remove"
                  aria-label={
                    t("madar.compare.remove", "Remove") + ": " + item.name
                  }
                  onClick={() => remove(item.id)}
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
          <div className="madar-tray__actions">
            <button type="button" className="madar-tray__clear" onClick={clear}>
              {t("madar.compare.clear", "Clear")}
            </button>
            {items.length > 1 ? (
              <Link to="/compare" className="madar-btn madar-btn--cta">
                {t("madar.compare.now", "Compare now")}
              </Link>
            ) : (
              <span className="madar-tray__hint">
                {t("madar.compare.add_one_more", "Add one more device")}
              </span>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
