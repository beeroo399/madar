/** One device spec read from a product's subtitle: "البطارية: ٤٠ ساعة" → { label, value }. */
export interface Spec {
  /** The part before the colon, when the merchant wrote one. */
  label?: string;
  value: string;
}

/** Separators a merchant can use between specs in the subtitle. */
const SEPARATORS = /\s*(?:\||·|•|\n)\s*/;
const LABELLED = /^([^:：]{1,30})\s*[:：]\s*(.+)$/;

/**
 * Madar reads device specs from the product subtitle (the short line under the name),
 * so a merchant needs no app or extra field: "البطارية: ٤٠ ساعة | الشاشة: ١٤ إنش".
 * A part without a colon is a spec with no label ("عزل ضوضاء").
 * Returns at most `max` specs; an empty or missing subtitle gives none.
 */
export function parseSpecs(subtitle: string | null | undefined, max = 6): Spec[] {
  if (typeof subtitle !== 'string') return [];
  const specs: Spec[] = [];
  for (const part of subtitle.split(SEPARATORS)) {
    const text = part.trim();
    if (!text) continue;
    const match = LABELLED.exec(text);
    specs.push(match ? { label: match[1].trim(), value: match[2].trim() } : { value: text });
    if (specs.length >= max) break;
  }
  return specs;
}

/** True when the subtitle holds more than one spec, so it reads as a spec list rather than a sentence. */
export function looksLikeSpecs(subtitle: string | null | undefined): boolean {
  if (typeof subtitle !== 'string') return false;
  return SEPARATORS.test(subtitle) || LABELLED.test(subtitle.trim());
}
