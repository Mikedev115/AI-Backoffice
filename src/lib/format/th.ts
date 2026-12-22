/**
 * Shared Thai formatting helpers.
 *
 * Standalone on purpose (zero imports from core/data/DOM) so both the pure
 * analytics modules and Svelte components can use the same formatting.
 */

export const NULL_TEXT = '—';

const THAI_SHORT_MONTHS = [
  'ม.ค.',
  'ก.พ.',
  'มี.ค.',
  'เม.ย.',
  'พ.ค.',
  'มิ.ย.',
  'ก.ค.',
  'ส.ค.',
  'ก.ย.',
  'ต.ค.',
  'พ.ย.',
  'ธ.ค.',
] as const;

const ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

function numberFormat(minimumFractionDigits: number, maximumFractionDigits: number): Intl.NumberFormat {
  return new Intl.NumberFormat('th-TH', { minimumFractionDigits, maximumFractionDigits });
}

function clampDigits(fractionDigits: number): number {
  if (!Number.isFinite(fractionDigits)) return 0;
  return Math.min(2, Math.max(0, Math.trunc(fractionDigits)));
}

function parseIsoDate(iso: string): { day: number; monthIndex: number; year: number } | null {
  const match = ISO_DATE_RE.exec(iso.trim());
  if (!match) return null;

  const year = Number(match[1]);
  const monthIndex = Number(match[2]) - 1;
  const day = Number(match[3]);
  if (monthIndex < 0 || monthIndex > 11 || day < 1 || day > 31) return null;

  // Reject impossible days such as 30 February via a UTC round-trip.
  const check = new Date(0);
  check.setUTCFullYear(year, monthIndex, day);
  check.setUTCHours(0, 0, 0, 0);
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== monthIndex ||
    check.getUTCDate() !== day
  ) {
    return null;
  }

  return { day, monthIndex, year };
}

/** Whole number with Thai locale grouping, e.g. 1234567 → "1,234,567". */
export function formatInt(value: number): string {
  if (!Number.isFinite(value)) return NULL_TEXT;
  return numberFormat(0, 0).format(value);
}

/**
 * Baht amount with the ฿ sign. Defaults to whole baht; pass 2 for unit costs.
 * Returns NULL_TEXT for null / non-finite input.
 */
export function formatBaht(value: number | null, fractionDigits = 0): string {
  if (value === null || !Number.isFinite(value)) return NULL_TEXT;
  const digits = clampDigits(fractionDigits);
  return `฿${numberFormat(digits, digits).format(value)}`;
}

/** Percentage value already expressed in percent (e.g. 2.99 → "2.99%"). */
export function formatPercent(value: number | null, fractionDigits = 2): string {
  if (value === null || !Number.isFinite(value)) return NULL_TEXT;
  const digits = clampDigits(fractionDigits);
  return `${numberFormat(digits, digits).format(value)}%`;
}

/** ROAS multiplier, e.g. 3 → "3.00×". Returns NULL_TEXT for null / non-finite input. */
export function formatRoas(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return NULL_TEXT;
  return `${numberFormat(2, 2).format(value)}×`;
}

/** ISO date → Thai date with Buddhist year and short month, e.g. "1 ธ.ค. 2569". */
export function formatThaiDate(iso: string): string {
  const parsed = parseIsoDate(iso);
  if (!parsed) return iso;
  return `${parsed.day} ${THAI_SHORT_MONTHS[parsed.monthIndex]} ${parsed.year + 543}`;
}

/** ISO date → short Thai day/month without the year, e.g. "1 ธ.ค." (chart axis). */
export function formatThaiShortDate(iso: string): string {
  const parsed = parseIsoDate(iso);
  if (!parsed) return iso;
  return `${parsed.day} ${THAI_SHORT_MONTHS[parsed.monthIndex]}`;
}
