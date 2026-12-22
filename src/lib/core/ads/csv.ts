import {
  ADS_REQUIRED_COLUMNS,
  type AdsColumn,
  type AdsDataset,
  type AdsRow,
} from '$lib/contracts/ads';
import type { Result, ServiceError } from '$lib/contracts/common';

export const EMPTY_FILE_MESSAGE = 'ไฟล์ว่าง — ไม่มีข้อมูลให้วิเคราะห์';

const NUMERIC_COLUMNS = [
  'spend',
  'impressions',
  'reach',
  'clicks',
  'results',
  'revenue',
] as const satisfies readonly AdsColumn[];

type NumericColumn = (typeof NUMERIC_COLUMNS)[number];

interface CsvRecord {
  /** 1-based physical line where the record starts (header is line 1). */
  line: number;
  cells: string[];
}

const ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const NUMBER_RE = /^\d+(\.\d+)?$/;

function fail(message: string, details?: string[]): Result<AdsDataset> {
  const error: ServiceError = details
    ? { code: 'VALIDATION_FAILED', message, details }
    : { code: 'VALIDATION_FAILED', message };
  return { ok: false, error };
}

/**
 * Minimal RFC-4180-style CSV reader: quoted fields (with commas, newlines and
 * "" escapes), CRLF or LF line endings, blank lines skipped. Never throws.
 */
function parseCsvRecords(text: string): CsvRecord[] {
  const records: CsvRecord[] = [];
  let cells: string[] = [];
  let field = '';
  let inQuotes = false;
  let hasContent = false;
  let line = 1;
  let recordLine = 1;

  const flushRecord = () => {
    cells.push(field);
    const isBlankLine = cells.length === 1 && cells[0].trim() === '';
    if (!isBlankLine) records.push({ line: recordLine, cells });
    cells = [];
    field = '';
    hasContent = false;
  };

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];

    if (inQuotes) {
      if (char === '"') {
        if (text[index + 1] === '"') {
          field += '"';
          index += 1;
        } else {
          inQuotes = false;
        }
      } else {
        if (char === '\n') line += 1;
        field += char;
      }
      continue;
    }

    if (char === '"') {
      inQuotes = true;
      hasContent = true;
      continue;
    }

    if (char === ',') {
      cells.push(field);
      field = '';
      hasContent = true;
      continue;
    }

    if (char === '\r' || char === '\n') {
      if (char === '\r' && text[index + 1] === '\n') index += 1;
      flushRecord();
      line += 1;
      recordLine = line;
      continue;
    }

    if (char !== ' ' && char !== '\t') hasContent = true;
    field += char;
  }

  if (hasContent || cells.length > 0 || field.trim() !== '') {
    flushRecord();
  }

  return records;
}

function isValidIsoDate(value: string): boolean {
  const match = ISO_DATE_RE.exec(value);
  if (!match) return false;

  const year = Number(match[1]);
  const monthIndex = Number(match[2]) - 1;
  const day = Number(match[3]);
  if (monthIndex < 0 || monthIndex > 11 || day < 1 || day > 31) return false;

  const check = new Date(0);
  check.setUTCFullYear(year, monthIndex, day);
  check.setUTCHours(0, 0, 0, 0);
  return (
    check.getUTCFullYear() === year &&
    check.getUTCMonth() === monthIndex &&
    check.getUTCDate() === day
  );
}

function parseNonNegativeNumber(raw: string): number | null {
  if (!NUMBER_RE.test(raw)) return null;
  const value = Number(raw);
  if (!Number.isFinite(value) || value < 0) return null;
  return value;
}

/**
 * Parse a Facebook Ads CSV export into an AdsDataset.
 * Pure function: the CSV text is passed in (no fs, no data imports).
 */
export function parseAdsCsv(text: string, fileName = ''): Result<AdsDataset> {
  const source = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
  const records = parseCsvRecords(source);

  if (records.length < 2) {
    return fail(EMPTY_FILE_MESSAGE);
  }

  const [headerRecord, ...dataRecords] = records as [CsvRecord, ...CsvRecord[]];
  const normalizedHeader = headerRecord.cells.map((cell) => cell.trim().toLowerCase());

  const columnIndex = new Map<string, number>();
  normalizedHeader.forEach((name, index) => {
    if (name !== '' && !columnIndex.has(name)) columnIndex.set(name, index);
  });

  const missing = ADS_REQUIRED_COLUMNS.filter((column) => !columnIndex.has(column));
  if (missing.length > 0) {
    return fail(`ไฟล์ CSV ขาดคอลัมน์: ${missing.join(', ')}`, [...missing]);
  }

  const rows: AdsRow[] = [];

  for (const record of dataRecords) {
    const rowNumber = record.line;

    if (record.cells.length !== normalizedHeader.length) {
      return fail(`แถวที่ ${rowNumber}: จำนวนคอลัมน์ไม่ตรงกับหัวตาราง`);
    }

    const cell = (column: AdsColumn): string =>
      (record.cells[columnIndex.get(column) ?? -1] ?? '').trim();

    const date = cell('date');
    if (!isValidIsoDate(date)) {
      return fail(`แถวที่ ${rowNumber}: วันที่ไม่ถูกต้อง (ต้องเป็น YYYY-MM-DD)`);
    }

    const numbers = {} as Record<NumericColumn, number>;
    for (const column of NUMERIC_COLUMNS) {
      const parsed = parseNonNegativeNumber(cell(column));
      if (parsed === null) {
        return fail(`แถวที่ ${rowNumber}: คอลัมน์ ${column} ไม่ใช่ตัวเลข`);
      }
      numbers[column] = parsed;
    }

    rows.push({
      date,
      campaignName: cell('campaign_name'),
      adSetName: cell('ad_set_name'),
      spend: numbers.spend,
      impressions: numbers.impressions,
      reach: numbers.reach,
      clicks: numbers.clicks,
      results: numbers.results,
      revenue: numbers.revenue,
    });
  }

  if (rows.length === 0) {
    return fail(EMPTY_FILE_MESSAGE);
  }

  const campaigns: string[] = [];
  const seenCampaigns = new Set<string>();
  for (const row of rows) {
    if (!seenCampaigns.has(row.campaignName)) {
      seenCampaigns.add(row.campaignName);
      campaigns.push(row.campaignName);
    }
  }

  let dateFrom = rows[0].date;
  let dateTo = rows[0].date;
  for (const row of rows) {
    if (row.date < dateFrom) dateFrom = row.date;
    if (row.date > dateTo) dateTo = row.date;
  }

  return {
    ok: true,
    value: {
      rows,
      campaigns,
      dateFrom,
      dateTo,
      fileName,
    },
  };
}
