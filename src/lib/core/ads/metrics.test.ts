import { describe, expect, it } from 'vitest';
import type { AdsDataset, AdsRow } from '$lib/contracts/ads';
import { filterByCampaign, summarize } from './metrics';

function makeRow(overrides: Partial<AdsRow> & { date: string; campaignName: string }): AdsRow {
  return {
    adSetName: 'ชุดทดสอบ',
    spend: 0,
    impressions: 0,
    reach: 0,
    clicks: 0,
    results: 0,
    revenue: 0,
    ...overrides,
  };
}

// Deliberately out of date order so sorting/grouping is exercised.
const rows: AdsRow[] = [
  makeRow({ date: '2026-12-02', campaignName: 'A', spend: 200, impressions: 2000, clicks: 100, results: 10, revenue: 600 }),
  makeRow({ date: '2026-12-01', campaignName: 'B', spend: 300, impressions: 1000, clicks: 20, results: 2, revenue: 360 }),
  makeRow({ date: '2026-12-01', campaignName: 'A', spend: 100, impressions: 1000, clicks: 50, results: 5, revenue: 300 }),
  makeRow({ date: '2026-12-02', campaignName: 'B', spend: 400, impressions: 4000, clicks: 120, results: 8, revenue: 480 }),
];

const dataset: AdsDataset = {
  rows,
  campaigns: ['A', 'B'],
  dateFrom: '2026-12-01',
  dateTo: '2026-12-02',
  fileName: 'test.csv',
};

describe('filterByCampaign', () => {
  it("returns every row for 'all'", () => {
    expect(filterByCampaign(dataset, 'all')).toHaveLength(4);
    expect(filterByCampaign(dataset, 'all')).toEqual(rows);
  });

  it('keeps only rows of the selected campaign, preserving order', () => {
    expect(filterByCampaign(dataset, 'A')).toEqual([rows[0], rows[2]]);
    expect(filterByCampaign(dataset, 'B')).toEqual([rows[1], rows[3]]);
  });

  it('returns an empty list for an unknown campaign', () => {
    expect(filterByCampaign(dataset, 'ไม่มีอยู่จริง')).toEqual([]);
  });
});

describe('summarize — KPI formulas', () => {
  const analytics = summarize(rows);

  it('sums spend, impressions, clicks and results', () => {
    expect(analytics.kpi.spend).toBe(1000);
    expect(analytics.kpi.impressions).toBe(8000);
    expect(analytics.kpi.clicks).toBe(290);
    expect(analytics.kpi.results).toBe(25);
  });

  it('computes CTR, cost per result and ROAS with exact formulas', () => {
    expect(analytics.kpi.ctr).toBeCloseTo((290 / 8000) * 100, 10);
    expect(analytics.kpi.costPerResult).toBeCloseTo(1000 / 25, 10);
    expect(analytics.kpi.roas).toBeCloseTo(1740 / 1000, 10);
  });

  it('returns zero CTR when there are no impressions', () => {
    const empty = summarize([makeRow({ date: '2026-12-01', campaignName: 'A', spend: 50, clicks: 3, results: 1 })]);
    expect(empty.kpi.ctr).toBe(0);
    expect(empty.kpi.costPerResult).toBe(50);
    expect(empty.kpi.roas).toBe(0);
  });

  it('returns null costPerResult when results are zero — never Infinity or NaN', () => {
    const zeroResults = summarize([
      makeRow({ date: '2026-12-01', campaignName: 'A', spend: 100, impressions: 1000, clicks: 10, revenue: 50 }),
    ]);

    expect(zeroResults.kpi.costPerResult).toBeNull();
    expect(zeroResults.kpi.costPerResult).not.toBeNaN();
    expect(Number.isFinite(zeroResults.kpi.costPerResult as unknown as number)).toBe(false);
    expect(zeroResults.kpi.roas).toBeCloseTo(0.5, 10);
    expect(zeroResults.campaigns[0]?.costPerResult).toBeNull();
  });

  it('returns null ROAS when spend is zero', () => {
    const noSpend = summarize([makeRow({ date: '2026-12-01', campaignName: 'A', impressions: 100, clicks: 5, results: 2, revenue: 100 })]);
    expect(noSpend.kpi.roas).toBeNull();
    expect(noSpend.kpi.costPerResult).toBe(0);
  });

  it('returns an all-zero, insight-free result for no rows', () => {
    const empty = summarize([]);
    expect(empty.kpi).toEqual({
      spend: 0,
      impressions: 0,
      clicks: 0,
      ctr: 0,
      results: 0,
      costPerResult: null,
      roas: null,
    });
    expect(empty.daily).toEqual([]);
    expect(empty.campaigns).toEqual([]);
    expect(empty.insights).toEqual([]);
  });
});

describe('summarize — daily and campaign breakdowns', () => {
  const analytics = summarize(rows);

  it('groups daily points by date in ascending order', () => {
    expect(analytics.daily).toEqual([
      { date: '2026-12-01', spend: 400, revenue: 660, results: 7, clicks: 70 },
      { date: '2026-12-02', spend: 600, revenue: 1080, results: 18, clicks: 220 },
    ]);
  });

  it('groups campaign rows in order of appearance with the same formulas', () => {
    expect(analytics.campaigns).toHaveLength(2);

    const [a, b] = analytics.campaigns;
    expect(a?.campaignName).toBe('A');
    expect(a?.spend).toBe(300);
    expect(a?.impressions).toBe(3000);
    expect(a?.clicks).toBe(150);
    expect(a?.ctr).toBeCloseTo(5, 10);
    expect(a?.results).toBe(15);
    expect(a?.costPerResult).toBeCloseTo(20, 10);
    expect(a?.roas).toBeCloseTo(3, 10);

    expect(b?.campaignName).toBe('B');
    expect(b?.spend).toBe(700);
    expect(b?.impressions).toBe(5000);
    expect(b?.clicks).toBe(140);
    expect(b?.ctr).toBeCloseTo(2.8, 10);
    expect(b?.results).toBe(10);
    expect(b?.costPerResult).toBeCloseTo(70, 10);
    expect(b?.roas).toBeCloseTo(1.2, 10);
  });
});

describe('summarize — insights', () => {
  it('produces the lowest cost-per-result, overspend warning and overall ROAS', () => {
    const { insights } = summarize(rows);

    expect(insights).toHaveLength(3);
    expect(insights[0]).toEqual({
      tone: 'positive',
      text: 'แคมเปญ «A» ต้นทุนต่อผลลัพธ์ต่ำสุดที่ ฿20.00 (ROAS 3.00×)',
    });
    expect(insights[1]).toEqual({
      tone: 'warning',
      text: 'แคมเปญ «B» ใช้งบ 70% ของทั้งหมด แต่ได้ผลเพียง 40%',
    });
    expect(insights[2]).toEqual({
      tone: 'neutral',
      text: 'ROAS รวม 1.74× — รายได้ ฿1,740 จากค่าโฆษณา ฿1,000',
    });
  });

  it('omits the warning when spend and results shares are balanced', () => {
    const balanced = summarize([
      makeRow({ date: '2026-12-01', campaignName: 'A', spend: 100, impressions: 1000, clicks: 50, results: 5, revenue: 300 }),
      makeRow({ date: '2026-12-01', campaignName: 'B', spend: 100, impressions: 1000, clicks: 50, results: 5, revenue: 300 }),
    ]);

    expect(balanced.insights).toHaveLength(2);
    expect(balanced.insights.map((insight) => insight.tone)).toEqual(['positive', 'neutral']);
  });

  it('only warns when the gap reaches 10 percentage points', () => {
    // A: spend 40% / results 50% (-10); B: spend 60% / results 50% (+10) → warning fires at exactly 10.
    const atThreshold = summarize([
      makeRow({ date: '2026-12-01', campaignName: 'A', spend: 40, impressions: 1000, clicks: 10, results: 5, revenue: 200 }),
      makeRow({ date: '2026-12-01', campaignName: 'B', spend: 60, impressions: 1000, clicks: 10, results: 5, revenue: 200 }),
    ]);
    expect(atThreshold.insights.some((insight) => insight.tone === 'warning')).toBe(true);

    // Spend share 56% vs results share 48% → gap 8 < 10 → no warning.
    const belowThreshold = summarize([
      makeRow({ date: '2026-12-01', campaignName: 'A', spend: 44, impressions: 1000, clicks: 10, results: 12, revenue: 200 }),
      makeRow({ date: '2026-12-01', campaignName: 'B', spend: 56, impressions: 1000, clicks: 10, results: 11, revenue: 200 }),
    ]);
    expect(belowThreshold.insights.some((insight) => insight.tone === 'warning')).toBe(false);
  });

  it('gives the single filtered campaign two insights without a share warning', () => {
    const onlyA = summarize(filterByCampaign(dataset, 'A'));
    expect(onlyA.insights).toHaveLength(2);
    expect(onlyA.insights[0]?.tone).toBe('positive');
    expect(onlyA.insights[0]?.text).toContain('แคมเปญ «A»');
    expect(onlyA.insights[1]?.tone).toBe('neutral');
  });

  it('never emits a lowest-cost insight when no campaign has results', () => {
    const noResults = summarize([
      makeRow({ date: '2026-12-01', campaignName: 'A', spend: 100, impressions: 1000, clicks: 20, revenue: 0 }),
      makeRow({ date: '2026-12-02', campaignName: 'A', spend: 100, impressions: 1200, clicks: 30, revenue: 0 }),
    ]);

    expect(noResults.insights.some((insight) => insight.text.includes('ต้นทุนต่อผลลัพธ์ต่ำสุด'))).toBe(false);
    expect(noResults.insights.length).toBeGreaterThanOrEqual(2);
    expect(noResults.insights.length).toBeLessThanOrEqual(3);
  });

  it('keeps insights between two and three items for the sample-shaped data', () => {
    const single = summarize([makeRow({ date: '2026-12-01', campaignName: 'A', spend: 100, impressions: 1000, clicks: 50, results: 5, revenue: 300 })]);
    expect(single.insights.length).toBeGreaterThanOrEqual(2);
    expect(single.insights.length).toBeLessThanOrEqual(3);
  });
});
