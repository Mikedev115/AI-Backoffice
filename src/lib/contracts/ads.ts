import type { Result } from './common';

export const ADS_REQUIRED_COLUMNS = [
  'date',
  'campaign_name',
  'ad_set_name',
  'spend',
  'impressions',
  'reach',
  'clicks',
  'results',
  'revenue',
] as const;

export type AdsColumn = (typeof ADS_REQUIRED_COLUMNS)[number];

export interface AdsRow {
  date: string;
  campaignName: string;
  adSetName: string;
  spend: number;
  impressions: number;
  reach: number;
  clicks: number;
  results: number;
  revenue: number;
}

export interface AdsDataset {
  rows: AdsRow[];
  campaigns: string[];
  dateFrom: string;
  dateTo: string;
  fileName: string;
}

export interface KpiSummary {
  spend: number;
  impressions: number;
  clicks: number;
  ctr: number;
  results: number;
  costPerResult: number | null;
  roas: number | null;
}

export interface DailyPoint {
  date: string;
  spend: number;
  revenue: number;
  results: number;
  clicks: number;
}

export interface CampaignRow {
  campaignName: string;
  spend: number;
  impressions: number;
  clicks: number;
  ctr: number;
  results: number;
  costPerResult: number | null;
  roas: number | null;
}

export interface Insight {
  tone: 'positive' | 'warning' | 'neutral';
  text: string;
}

export interface AdsAnalytics {
  kpi: KpiSummary;
  daily: DailyPoint[];
  campaigns: CampaignRow[];
  insights: Insight[];
}

export interface AdsService {
  loadSample(): Promise<Result<AdsDataset>>;
  parseCsv(csvText: string, fileName: string): Promise<Result<AdsDataset>>;
  connectFacebook(): Promise<Result<never>>;
  filterByCampaign(dataset: AdsDataset, campaign: string | 'all'): AdsRow[];
  summarize(rows: AdsRow[]): AdsAnalytics;
}
