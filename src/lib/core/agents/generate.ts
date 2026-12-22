import type {
  AgentResult,
  Competitor,
  CompetitorPoint,
  ContentIdea,
  PostImageSpec,
  StoryboardScene,
} from '$lib/contracts/agents';

export interface AgentMaterial {
  summary: CompetitorPoint[];
  ideas: ContentIdea[];
  postImage: PostImageSpec;
  storyboard: StoryboardScene[];
  voiceScript: string;
}

export interface CompanyInfo {
  name: string;
  product: string;
  tagline?: string;
}

const SUMMARY_MIN = 3;
const SUMMARY_MAX = 5;
const IDEAS_REQUIRED = 3;
const SCENES_REQUIRED = 3;

function assertCounts(material: AgentMaterial): void {
  if (material.summary.length < SUMMARY_MIN || material.summary.length > SUMMARY_MAX) {
    throw new Error(
      `สรุปคู่แข่งต้องมี ${SUMMARY_MIN}–${SUMMARY_MAX} ข้อ (พบ ${material.summary.length} ข้อ)`,
    );
  }
  if (material.ideas.length !== IDEAS_REQUIRED) {
    throw new Error(
      `ไอเดียคอนเทนต์ต้องมี ${IDEAS_REQUIRED} แบบ (พบ ${material.ideas.length} แบบ)`,
    );
  }
  if (material.storyboard.length !== SCENES_REQUIRED) {
    throw new Error(
      `สตอรีบอร์ดต้องมี ${SCENES_REQUIRED} ฉาก (พบ ${material.storyboard.length} ฉาก)`,
    );
  }
}

function fillFooter(template: string, company: CompanyInfo): string {
  const filled = template
    .replace(/\{company\}/g, () => company.name)
    .replace(/\{product\}/g, () => company.product);
  const missing: string[] = [];
  if (!filled.includes(company.name)) {
    missing.push(company.name);
  }
  if (!filled.includes(company.product)) {
    missing.push(company.product);
  }
  return missing.length > 0 ? [filled, ...missing].join(' · ') : filled;
}

export function generateResult(
  competitor: Competitor,
  material: AgentMaterial,
  company: CompanyInfo,
): AgentResult {
  assertCounts(material);

  return {
    competitorId: competitor.id,
    summary: material.summary.map((point) => ({ ...point })),
    ideas: material.ideas.map((idea) => ({
      ...idea,
      hashtags: [...idea.hashtags],
    })),
    postImage: {
      ...material.postImage,
      competitorId: competitor.id,
      points: [...material.postImage.points],
      footer: fillFooter(material.postImage.footer, company),
    },
    storyboard: material.storyboard.map((scene) => ({ ...scene })),
    voiceScript: material.voiceScript,
  };
}
