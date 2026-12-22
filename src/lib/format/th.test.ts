import { describe, expect, it } from 'vitest';
import { NULL_TEXT, formatBaht, formatInt, formatPercent, formatRoas, formatThaiDate, formatThaiShortDate } from './th';

describe('format/th', () => {
  it('formats integers with th-TH grouping', () => {
    expect(formatInt(0)).toBe('0');
    expect(formatInt(12708)).toBe('12,708');
    expect(formatInt(1234567)).toBe('1,234,567');
    expect(formatInt(Number.NaN)).toBe(NULL_TEXT);
  });

  it('formats baht amounts, with optional fraction digits', () => {
    expect(formatBaht(12708)).toBe('฿12,708');
    expect(formatBaht(28.413, 2)).toBe('฿28.41');
    expect(formatBaht(0)).toBe('฿0');
    expect(formatBaht(null)).toBe(NULL_TEXT);
    expect(formatBaht(Number.POSITIVE_INFINITY)).toBe(NULL_TEXT);
  });

  it('formats percentages', () => {
    expect(formatPercent(2.9934)).toBe('2.99%');
    expect(formatPercent(55.93, 0)).toBe('56%');
    expect(formatPercent(null)).toBe(NULL_TEXT);
  });

  it('formats ROAS with the multiplier sign', () => {
    expect(formatRoas(3)).toBe('3.00×');
    expect(formatRoas(1.9718)).toBe('1.97×');
    expect(formatRoas(null)).toBe(NULL_TEXT);
    expect(formatRoas(Number.NaN)).toBe(NULL_TEXT);
  });

  it('formats Thai dates in the Buddhist era with short month names', () => {
    expect(formatThaiDate('2026-12-01')).toBe('1 ธ.ค. 2569');
    expect(formatThaiDate('2026-12-14')).toBe('14 ธ.ค. 2569');
    expect(formatThaiDate('2027-01-05')).toBe('5 ม.ค. 2570');
    expect(formatThaiDate('2026-04-30')).toBe('30 เม.ย. 2569');
    expect(formatThaiDate('not-a-date')).toBe('not-a-date');
  });

  it('formats short Thai day/month labels for chart axes', () => {
    expect(formatThaiShortDate('2026-12-01')).toBe('1 ธ.ค.');
    expect(formatThaiShortDate('2026-08-09')).toBe('9 ส.ค.');
    expect(formatThaiShortDate('bad')).toBe('bad');
  });

  it('exposes the shared null placeholder', () => {
    expect(NULL_TEXT).toBe('—');
  });
});
