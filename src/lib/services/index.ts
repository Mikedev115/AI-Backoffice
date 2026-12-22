import type { AdsService } from '$lib/contracts/ads';
import type { MarketingAgentService } from '$lib/contracts/agents';
import type { BackendGate } from '$lib/contracts/backend';
import type { KnowledgeService } from '$lib/contracts/knowledge';
import { createAdsService } from './ads.demo';
import { createAgentsService } from './agents.demo';
import { demoBackendGate } from './backend.demo';
import { createKnowledgeService } from './knowledge.demo';

export interface AppServices {
  knowledge: KnowledgeService;
  agents: MarketingAgentService;
  ads: AdsService;
  backend: BackendGate;
}

export const services: AppServices = {
  knowledge: createKnowledgeService(),
  agents: createAgentsService(),
  ads: createAdsService(),
  backend: demoBackendGate,
};
