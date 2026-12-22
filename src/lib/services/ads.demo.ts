import type { AdsDataset, AdsService } from '$lib/contracts/ads';
import type { Result } from '$lib/contracts/common';
import { parseAdsCsv } from '$lib/core/ads/csv';
import { filterByCampaign as filterRows, summarize as summarizeRows } from '$lib/core/ads/metrics';
import sampleCsv from '$lib/data/ads-sample.csv?raw';
import { demoBackendGate } from './backend.demo';

export const SAMPLE_FILE_NAME = 'ads-sample.csv';

export function createAdsService(): AdsService {
  return {
    async loadSample(): Promise<Result<AdsDataset>> {
      return parseAdsCsv(sampleCsv, SAMPLE_FILE_NAME);
    },

    async parseCsv(csvText: string, fileName: string): Promise<Result<AdsDataset>> {
      return parseAdsCsv(csvText, fileName);
    },

    async connectFacebook(): Promise<Result<never>> {
      return {
        ok: false,
        error: demoBackendGate.require('ads.connect'),
      };
    },

    filterByCampaign(dataset, campaign) {
      return filterRows(dataset, campaign);
    },

    summarize(rows) {
      return summarizeRows(rows);
    },
  };
}
