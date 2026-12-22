import type {
  AdsAnalytics,
  AdsDataset,
  AdsRow,
  CampaignRow,
  DailyPoint,
  Insight,
  KpiSummary,
} from '$lib/contracts/ads';
import { formatBaht, formatInt, formatPercent, formatRoas, formatThaiDate } from '$lib/format/th';

const SHARE_GAP_THRESHOLD_POINTS = 10;

interface Totals {
  spend: number;
  impressions: number;
  clicks: number;
  results: number;
  revenue: number;
}

function emptyTotals(): Totals {
  return { spend: 0, impressions: 0, clicks: 0, results: 0, revenue: 0 };
}

function addRow(totals: Totals, row: AdsRow): void {
  totals.spend += row.spend;
  totals.impressions += row.impressions;
  totals.clicks += row.clicks;
  totals.results += row.results;
  totals.revenue += row.revenue;
}

function ctrOf(clicks: number, impressions: number): number {
  return impressions > 0 ? (clicks / impressions) * 100 : 0;
}

function costPerResultOf(spend: number, results: number): number | null {
  return results > 0 ? spend / results : null;
}

function roasOf(revenue: number, spend: number): number | null {
  return spend > 0 ? revenue / spend : null;
}

/** Keep only rows of one campaign; 'all' keeps the dataset as-is. */
export function filterByCampaign(dataset: AdsDataset, campaign: string | 'all'): AdsRow[] {
  if (campaign === 'all') return dataset.rows;
  return dataset.rows.filter((row) => row.campaignName === campaign);
}

function buildInsights(kpi: KpiSummary, daily: DailyPoint[], campaigns: CampaignRow[]): Insight[] {
  const insights: Insight[] = [];

  // 1) Campaign with the lowest cost per result.
  let cheapest: CampaignRow | null = null;
  for (const campaign of campaigns) {
    if (campaign.costPerResult === null) continue;
    if (cheapest === null || campaign.costPerResult < (cheapest.costPerResult as number)) {
      cheapest = campaign;
    }
  }
  if (cheapest !== null && cheapest.costPerResult !== null) {
    const roasPart = cheapest.roas !== null ? ` (ROAS ${formatRoas(cheapest.roas)})` : '';
    insights.push({
      tone: 'positive',
      text: `แคมเปญ «${cheapest.campaignName}» ต้นทุนต่อผลลัพธ์ต่ำสุดที่ ${formatBaht(cheapest.costPerResult, 2)}${roasPart}`,
    });
  }

  // 2) Campaign whose spend share exceeds its results share by at least 10 points.
  if (kpi.spend > 0 && kpi.results > 0) {
    let worst: { campaign: CampaignRow; gap: number } | null = null;
    for (const campaign of campaigns) {
      const spendShare = (campaign.spend / kpi.spend) * 100;
      const resultsShare = (campaign.results / kpi.results) * 100;
      const gap = spendShare - resultsShare;
      if (gap >= SHARE_GAP_THRESHOLD_POINTS && (worst === null || gap > worst.gap)) {
        worst = { campaign, gap };
      }
    }
    if (worst !== null) {
      const spendShare = (worst.campaign.spend / kpi.spend) * 100;
      const resultsShare = (worst.campaign.results / kpi.results) * 100;
      insights.push({
        tone: 'warning',
        text: `แคมเปญ «${worst.campaign.campaignName}» ใช้งบ ${formatPercent(spendShare, 0)} ของทั้งหมด แต่ได้ผลเพียง ${formatPercent(resultsShare, 0)}`,
      });
    }
  }

  // 3) Overall ROAS (neutral).
  const totalRevenue = daily.reduce((sum, point) => sum + point.revenue, 0);
  if (kpi.roas !== null) {
    insights.push({
      tone: 'neutral',
      text: `ROAS รวม ${formatRoas(kpi.roas)} — รายได้ ${formatBaht(totalRevenue)} จากค่าโฆษณา ${formatBaht(kpi.spend)}`,
    });
  }

  // Fallbacks so valid data still yields 2–3 items.
  if (insights.length < 2) {
    const topDay = highestRevenueDay(daily);
    if (topDay !== null && topDay.revenue > 0) {
      insights.push({
        tone: 'neutral',
        text: `วันที่ทำรายได้สูงสุดคือ ${formatThaiDate(topDay.date)} (${formatBaht(topDay.revenue)})`,
      });
    }
  }
  if (insights.length < 2 && kpi.impressions > 0) {
    insights.push({
      tone: 'neutral',
      text: `CTR รวม ${formatPercent(kpi.ctr)} — ${formatInt(kpi.clicks)} คลิกจาก ${formatInt(kpi.impressions)} การแสดงผล`,
    });
  }

  return insights;
}

function highestRevenueDay(daily: DailyPoint[]): DailyPoint | null {
  let top: DailyPoint | null = null;
  for (const point of daily) {
    if (top === null || point.revenue > top.revenue) top = point;
  }
  return top;
}

/**
 * Compute KPIs, daily series, per-campaign rows and insights from raw rows.
 * Pure function: same rows in, same analytics out.
 */
export function summarize(rows: AdsRow[]): AdsAnalytics {
  const totals = emptyTotals();
  const dailyMap = new Map<string, DailyPoint>();
  const campaignMap = new Map<string, Totals>();

  for (const row of rows) {
    addRow(totals, row);

    let day = dailyMap.get(row.date);
    if (day === undefined) {
      day = { date: row.date, spend: 0, revenue: 0, results: 0, clicks: 0 };
      dailyMap.set(row.date, day);
    }
    day.spend += row.spend;
    day.revenue += row.revenue;
    day.results += row.results;
    day.clicks += row.clicks;

    let campaignTotals = campaignMap.get(row.campaignName);
    if (campaignTotals === undefined) {
      campaignTotals = emptyTotals();
      campaignMap.set(row.campaignName, campaignTotals);
    }
    addRow(campaignTotals, row);
  }

  const kpi: KpiSummary = {
    spend: totals.spend,
    impressions: totals.impressions,
    clicks: totals.clicks,
    ctr: ctrOf(totals.clicks, totals.impressions),
    results: totals.results,
    costPerResult: costPerResultOf(totals.spend, totals.results),
    roas: roasOf(totals.revenue, totals.spend),
  };

  const daily = [...dailyMap.values()].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));

  const campaigns: CampaignRow[] = [...campaignMap.entries()].map(([campaignName, c]) => ({
    campaignName,
    spend: c.spend,
    impressions: c.impressions,
    clicks: c.clicks,
    ctr: ctrOf(c.clicks, c.impressions),
    results: c.results,
    costPerResult: costPerResultOf(c.spend, c.results),
    roas: roasOf(c.revenue, c.spend),
  }));

  return {
    kpi,
    daily,
    campaigns,
    insights: buildInsights(kpi, daily, campaigns),
  };
}
