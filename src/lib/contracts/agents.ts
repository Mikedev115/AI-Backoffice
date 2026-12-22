import type { Result } from './common';

export type AgentStepId = 'research' | 'content' | 'image' | 'video';
export type StepStatus = 'pending' | 'running' | 'done';

export interface StepState {
  id: AgentStepId;
  label: string;
  status: StepStatus;
}

export interface Competitor {
  id: string;
  name: string;
  tagline: string;
  positioning: string;
  priceRange: string;
  channels: string[];
  facts: string[];
  sources: string[];
}

export interface CompetitorPoint {
  text: string;
  source: string;
}

export interface ContentIdea {
  title: string;
  caption: string;
  hashtags: string[];
  audience: string;
}

export interface PostImageSpec {
  competitorId: string;
  badge: string;
  headline: string;
  subline: string;
  points: string[];
  footer: string;
}

export interface StoryboardScene {
  index: 1 | 2 | 3;
  time: string;
  visual: string;
  voice: string;
}

export interface AgentResult {
  competitorId: string;
  summary: CompetitorPoint[];
  ideas: ContentIdea[];
  postImage: PostImageSpec;
  storyboard: StoryboardScene[];
  voiceScript: string;
}

export interface AgentRunState {
  competitorId: string;
  steps: StepState[];
  result: AgentResult | null;
}

export interface MarketingAgentService {
  listCompetitors(): Promise<Result<Competitor[]>>;
  run(
    competitorId: string,
    onProgress: (state: AgentRunState) => void,
    signal?: AbortSignal,
  ): Promise<Result<AgentResult>>;
  publishToSchedule(result: AgentResult): Promise<Result<never>>;
}
