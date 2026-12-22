import { describe, expect, it } from 'vitest';
import sampleCsv from '../../data/ads-sample.csv?raw';
import invalidRowCsv from './__fixtures__/invalid-row.csv?raw';
import missingColumnsCsv from './__fixtures__/missing-columns.csv?raw';
import otherValidCsv from './__fixtures__/other-valid.csv?raw';
import { ADS_REQUIRED_COLUMNS } from '$lib/contracts/ads';
import { EMPTY_FILE_MESSAGE, parseAdsCsv } from './csv';

const HEADER = 'date,campaign_name,ad_set_name,spend,impressions,reach,clicks,results,revenue';
const VALID_ROW = '2026-12-01,แคมเปญเอ,ชุดที่หนึ่ง,100,1000,800,50,5,250';

function expectOk(result: ReturnType<typeof parseAdsCsv>) {
  if (!result.ok) {
    throw new Error(`expected ok result, got error: ${result.error.message}`);
  }
  return result.value;
}

function expectError(result: ReturnType<typeof parseAdsCsv>) {
  if (result.ok) {
    throw new Error('expected error result, got ok');
  }
  return result.error;
}

describe('parseAdsCsv — sample file', () => {
  it('parses the bundled sample into 28 rows, 2 campaigns and the full date range', () => {
    const dataset = expectOk(parseAdsCsv(sampleCsv, 'ads-sample.csv'));

    expect(dataset.rows).toHaveLength(28);
    expect(dataset.campaigns).toHaveLength(2);
    expect(dataset.dateFrom).toBe('2026-12-01');
    expect(dataset.dateTo).toBe('2026-12-14');
    expect(dataset.fileName).toBe('ads-sample.csv');
  });

  it('defaults fileName to an empty string', () => {
    const dataset = expectOk(parseAdsCsv(`${HEADER}\n${VALID_ROW}`));
    expect(dataset.fileName).toBe('');
  });
});

describe('parseAdsCsv — fixtures', () => {
  it('reports missing columns in the order of ADS_REQUIRED_COLUMNS', () => {
    const error = expectError(parseAdsCsv(missingColumnsCsv, 'missing-columns.csv'));

    expect(error.code).toBe('VALIDATION_FAILED');
    expect(error.message).toBe('ไฟล์ CSV ขาดคอลัมน์: clicks, revenue');
    expect(error.details).toEqual(['clicks', 'revenue']);
    expect(error.message).toContain('ขาดคอลัมน์');
  });

  it('reports the line and column of an invalid numeric cell', () => {
    const error = expectError(parseAdsCsv(invalidRowCsv, 'invalid-row.csv'));

    expect(error.code).toBe('VALIDATION_FAILED');
    expect(error.message).toBe('แถวที่ 3: คอลัมน์ spend ไม่ใช่ตัวเลข');
  });

  it('accepts a valid file with reordered header, extra column and quoted names', () => {
    const dataset = expectOk(parseAdsCsv(otherValidCsv, 'other-valid.csv'));

    expect(dataset.rows).toHaveLength(4);
    expect(dataset.campaigns).toEqual(['แคมเปญทดสอบ, หนึ่ง', 'แคมเปญทดสอบ สอง']);
    expect(dataset.dateFrom).toBe('2026-11-01');
    expect(dataset.dateTo).toBe('2026-11-03');
    expect(dataset.fileName).toBe('other-valid.csv');

    expect(dataset.rows[0]).toEqual({
      date: '2026-11-01',
      campaignName: 'แคมเปญทดสอบ, หนึ่ง',
      adSetName: 'ชุดเอ, ทดสอบ',
      spend: 120,
      impressions: 3000,
      reach: 2000,
      clicks: 90,
      results: 9,
      revenue: 540,
    });
    expect(dataset.rows[0]).not.toHaveProperty('channel');
  });
});

describe('parseAdsCsv — empty input', () => {
  it('rejects an empty string with the Thai empty-file message', () => {
    const error = expectError(parseAdsCsv(''));
    expect(error.code).toBe('VALIDATION_FAILED');
    expect(error.message).toBe('ไฟล์ว่าง — ไม่มีข้อมูลให้วิเคราะห์');
    expect(error.message).toBe(EMPTY_FILE_MESSAGE);
  });

  it.each([
    ['whitespace only', '   \n\r\n  \n'],
    ['header only', `${HEADER}\n`],
    ['header with blank lines', `${HEADER}\n\n\n`],
    ['BOM + header only', `\uFEFF${HEADER}\n`],
  ])('treats %s as an empty file', (_label, text) => {
    const error = expectError(parseAdsCsv(text));
    expect(error.message).toBe('ไฟล์ว่าง — ไม่มีข้อมูลให้วิเคราะห์');
  });
});

describe('parseAdsCsv — parsing details', () => {
  it('strips a UTF-8 BOM before reading the header', () => {
    const dataset = expectOk(parseAdsCsv(`\uFEFF${HEADER}\n${VALID_ROW}\n`));
    expect(dataset.rows).toHaveLength(1);
    expect(dataset.rows[0]?.campaignName).toBe('แคมเปญเอ');
  });

  it('handles quoted fields with commas and "" escapes, CRLF line endings and blank lines', () => {
    const csv = [
      HEADER,
      '2026-12-01,"แบรนด์, ""ภูผา""","ชุดทดสอบ, หลัก",100.5,1000,800,50,5,250',
      '',
      '   ',
      '2026-12-02,แบรนด์อื่น,ชุดสอง,200,2000,1500,80,8,400',
      '',
    ].join('\r\n');

    const dataset = expectOk(parseAdsCsv(csv));

    expect(dataset.rows).toHaveLength(2);
    expect(dataset.rows[0]).toEqual({
      date: '2026-12-01',
      campaignName: 'แบรนด์, "ภูผา"',
      adSetName: 'ชุดทดสอบ, หลัก',
      spend: 100.5,
      impressions: 1000,
      reach: 800,
      clicks: 50,
      results: 5,
      revenue: 250,
    });
    expect(dataset.rows[1]?.campaignName).toBe('แบรนด์อื่น');
  });

  it('trims and lowercases header names and ignores extra columns', () => {
    const csv = [
      ' Date , CAMPAIGN_NAME ,ad_set_name,spend,impressions,reach,clicks,results,revenue, note ',
      '2026-12-01,แคมเปญเอ,ชุดที่หนึ่ง,100,1000,800,50,5,250, ignored',
    ].join('\n');

    const dataset = expectOk(parseAdsCsv(csv));
    expect(dataset.rows).toHaveLength(1);
    expect(dataset.rows[0]?.spend).toBe(100);
  });

  it('lists campaigns in order of appearance and computes min/max dates from unordered rows', () => {
    const csv = [
      HEADER,
      '2026-12-05,แบรนด์บี,ชุดบี,100,1000,800,50,5,250',
      '2026-12-01,แบรนด์เอ,ชุดเอ,100,1000,800,50,5,250',
      '2026-12-03,แบรนด์บี,ชุดบี,100,1000,800,50,5,250',
      '2026-12-02,แบรนด์ซี,ชุดซี,100,1000,800,50,5,250',
    ].join('\n');

    const dataset = expectOk(parseAdsCsv(csv));
    expect(dataset.campaigns).toEqual(['แบรนด์บี', 'แบรนด์เอ', 'แบรนด์ซี']);
    expect(dataset.dateFrom).toBe('2026-12-01');
    expect(dataset.dateTo).toBe('2026-12-05');
  });

  it('requires every required column name to be present', () => {
    const error = expectError(parseAdsCsv(`${HEADER.replace(',reach', '')}\n2026-12-01,เอ,ชุด,1,1,1,1,1\n`));
    expect(error.message).toBe('ไฟล์ CSV ขาดคอลัมน์: reach');
    expect(error.details).toEqual(['reach']);
  });
});

describe('parseAdsCsv — row validation', () => {
  it('rejects rows whose cell count differs from the header', () => {
    const error = expectError(parseAdsCsv(`${HEADER}\n2026-12-01,แคมเปญเอ,ชุดที่หนึ่ง,100,1000,800,50\n`));
    expect(error.code).toBe('VALIDATION_FAILED');
    expect(error.message).toBe('แถวที่ 2: จำนวนคอลัมน์ไม่ตรงกับหัวตาราง');
  });

  it.each(['2026-02-30', '2026-13-01', '2026-12-1', '01/12/2026', '', '2026-1-01'])(
    'rejects invalid date %j',
    (badDate) => {
      const csv = `${HEADER}\n${badDate},แคมเปญเอ,ชุดที่หนึ่ง,100,1000,800,50,5,250\n`;
      const error = expectError(parseAdsCsv(csv));
      expect(error.message).toBe('แถวที่ 2: วันที่ไม่ถูกต้อง (ต้องเป็น YYYY-MM-DD)');
    },
  );

  it.each([
    ['spend', 3],
    ['impressions', 4],
    ['reach', 5],
    ['clicks', 6],
    ['results', 7],
    ['revenue', 8],
  ] as const)('rejects a non-numeric %s value and names the column', (column, index) => {
    const cells = ['2026-12-01', 'แคมเปญเอ', 'ชุดที่หนึ่ง', '100', '1000', '800', '50', '5', '250'];
    cells[index] = 'abc';
    const error = expectError(parseAdsCsv(`${HEADER}\n${cells.join(',')}\n`));

    expect(error.message).toBe(`แถวที่ ${2}: คอลัมน์ ${column} ไม่ใช่ตัวเลข`);
  });

  it.each(['-5', '', '1,000', '12x', '1e3', 'Infinity'])(
    'rejects %j as a numeric value',
    (badValue) => {
      const csv = `${HEADER}\n2026-12-01,แคมเปญเอ,ชุดที่หนึ่ง,"${badValue}",1000,800,50,5,250\n`;
      const error = expectError(parseAdsCsv(csv));
      expect(error.message).toBe('แถวที่ 2: คอลัมน์ spend ไม่ใช่ตัวเลข');
    },
  );

  it('reports the first offending data row using its physical line number', () => {
    const csv = [HEADER, VALID_ROW, '', '2026-12-02,แคมเปญเอ,ชุดที่หนึ่ง,100,1000,800,50,-,250'].join('\n');
    const error = expectError(parseAdsCsv(csv));
    expect(error.message).toBe('แถวที่ 4: คอลัมน์ results ไม่ใช่ตัวเลข');
  });

  it('has one entry per required column in the contract', () => {
    expect(ADS_REQUIRED_COLUMNS).toHaveLength(9);
  });
});
