import { describe, expect, it } from 'vitest';
import sampleCsv from '../../data/ads-sample.csv?raw';
import { parseAdsCsv } from './csv';
import { filterByCampaign, summarize } from './metrics';

function loadSample() {
  const result = parseAdsCsv(sampleCsv, 'ads-sample.csv');
  if (!result.ok) {
    throw new Error(`sample CSV failed to parse: ${result.error.message}`);
  }
  return result.value;
}

function dateRange(from: string, to: string): string[] {
  const dates: string[] = [];
  const start = Date.UTC(2026, 11, 1);
  for (let day = 0; day < 14; day += 1) {
    dates.push(new Date(start + day * 86_400_000).toISOString().slice(0, 10));
  }
  expect(dates[0]).toBe(from);
  expect(dates[dates.length - 1]).toBe(to);
  return dates;
}

describe('ads-sample.csv', () => {
  const dataset = loadSample();

  it('has 28 rows, 2 campaigns and 14 days from 2026-12-01 to 2026-12-14', () => {
    expect(dataset.rows).toHaveLength(28);
    expect(dataset.campaigns).toEqual(['เปิดตัวชาสมุนไพร', 'รีทาร์เก็ตติ้ง']);
    expect(dataset.dateFrom).toBe('2026-12-01');
    expect(dataset.dateTo).toBe('2026-12-14');
  });

  it('covers every date for every campaign with one row per campaign-day', () => {
    const dates = dateRange('2026-12-01', '2026-12-14');
    const seen = new Set<string>();

    for (const campaign of dataset.campaigns) {
      const campaignRows = filterByCampaign(dataset, campaign);
      expect(campaignRows).toHaveLength(14);
      expect(campaignRows.map((row) => row.date)).toEqual(dates);
    }

    for (const row of dataset.rows) {
      const key = `${row.campaignName}|${row.date}`;
      expect(seen.has(key)).toBe(false);
      seen.add(key);
    }
    expect(seen.size).toBe(28);
  });

  it('keeps every row plausible and non-negative', () => {
    for (const row of dataset.rows) {
      expect(row.reach).toBeLessThanOrEqual(row.impressions);
      expect(row.clicks).toBeLessThanOrEqual(row.impressions);
      expect(row.results).toBeLessThanOrEqual(row.clicks);

      for (const value of [row.spend, row.impressions, row.reach, row.clicks, row.results, row.revenue]) {
        expect(Number.isFinite(value)).toBe(true);
        expect(value).toBeGreaterThanOrEqual(0);
      }
      expect(row.spend).toBeGreaterThan(0);
      expect(row.adSetName.length).toBeGreaterThan(0);
    }
  });

  it('has the campaign totals the demo story relies on', () => {
    const [a, b] = dataset.campaigns.map((campaign) => summarize(filterByCampaign(dataset, campaign)).campaigns[0]);
    const sum = (rows: typeof dataset.rows, key: 'spend' | 'results' | 'revenue' | 'impressions' | 'clicks') =>
      rows.reduce((total, row) => total + row[key], 0);

    const rowsA = filterByCampaign(dataset, dataset.campaigns[0] ?? '');
    const rowsB = filterByCampaign(dataset, dataset.campaigns[1] ?? '');

    expect(sum(rowsA, 'spend')).toBe(5569);
    expect(sum(rowsA, 'results')).toBe(196);
    expect(sum(rowsA, 'revenue')).toBe(16679);
    expect(sum(rowsB, 'spend')).toBe(7069);
    expect(sum(rowsB, 'results')).toBe(92);
    expect(sum(rowsB, 'revenue')).toBe(8240);
    expect(sum(dataset.rows, 'spend')).toBe(12638);
    expect(sum(dataset.rows, 'impressions')).toBe(566100);
    expect(sum(dataset.rows, 'clicks')).toBe(14759);
    expect(sum(dataset.rows, 'results')).toBe(288);
    expect(sum(dataset.rows, 'revenue')).toBe(24919);

    expect(a?.campaignName).toBe('เปิดตัวชาสมุนไพร');
    expect(a?.costPerResult).toBeCloseTo(5569 / 196, 6);
    expect(a?.roas).toBeCloseTo(16679 / 5569, 6);
    expect(b?.campaignName).toBe('รีทาร์เก็ตติ้ง');
    expect(b?.costPerResult).toBeCloseTo(7069 / 92, 6);
    expect(b?.roas).toBeCloseTo(8240 / 7069, 6);
  });

  it('tells the planned story: A cheapest per result, B overspends on spend share', () => {
    const analytics = summarize(dataset.rows);
    const [a, b] = analytics.campaigns;

    expect(a?.costPerResult).not.toBeNull();
    expect(b?.costPerResult).not.toBeNull();
    expect(a!.costPerResult!).toBeLessThan(b!.costPerResult!);
    expect(a!.roas!).toBeGreaterThan(2.8);
    expect(a!.roas!).toBeLessThan(3.2);
    expect(b!.roas!).toBeGreaterThan(1.05);
    expect(b!.roas!).toBeLessThan(1.3);

    const spendShareB = (summarize(filterByCampaign(dataset, dataset.campaigns[1] ?? '')).kpi.spend / analytics.kpi.spend) * 100;
    const resultsShareB = (summarize(filterByCampaign(dataset, dataset.campaigns[1] ?? '')).kpi.results / analytics.kpi.results) * 100;
    expect(spendShareB - resultsShareB).toBeGreaterThanOrEqual(10);

    expect(analytics.insights).toHaveLength(3);
    expect(analytics.insights[0]?.tone).toBe('positive');
    expect(analytics.insights[0]?.text).toContain('เปิดตัวชาสมุนไพร');
    expect(analytics.insights[0]?.text).toContain('฿28.41');
    expect(analytics.insights[1]?.tone).toBe('warning');
    expect(analytics.insights[1]?.text).toContain('รีทาร์เก็ตติ้ง');
    expect(analytics.insights[1]?.text).toContain('56%');
    expect(analytics.insights[1]?.text).toContain('32%');
    expect(analytics.insights[2]?.tone).toBe('neutral');
    expect(analytics.insights[2]?.text).toContain('ROAS รวม 1.97×');
  });
});
