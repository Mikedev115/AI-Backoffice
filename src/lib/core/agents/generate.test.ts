import { describe, expect, it } from 'vitest';
import type { Competitor } from '$lib/contracts/agents';
import { AGENT_MATERIALS, COMPETITORS } from '$lib/data/agents';
import { COMPANY } from '$lib/data/company';
import { generateResult, type AgentMaterial } from './generate';

function getCompetitor(id: string): Competitor {
  const found = COMPETITORS.find((item) => item.id === id);
  if (!found) throw new Error(`ไม่พบคู่แข่ง ${id} ในข้อมูลตัวอย่าง`);
  return found;
}

function getMaterial(id: string): AgentMaterial {
  const material = AGENT_MATERIALS[id];
  if (!material) throw new Error(`ไม่พบข้อมูลของคู่แข่ง ${id} ในข้อมูลตัวอย่าง`);
  return material;
}

function cloneMaterial(material: AgentMaterial): AgentMaterial {
  return {
    summary: material.summary.map((point) => ({ ...point })),
    ideas: material.ideas.map((idea) => ({ ...idea, hashtags: [...idea.hashtags] })),
    postImage: { ...material.postImage, points: [...material.postImage.points] },
    storyboard: material.storyboard.map((scene) => ({ ...scene })),
    voiceScript: material.voiceScript,
  };
}

const EXPECTED_TIMES = ['0:00–0:05', '0:05–0:10', '0:10–0:15'];

describe('sample competitor data', () => {
  it('has exactly two fictional competitors with at least four fictional sources each', () => {
    expect(COMPETITORS).toHaveLength(2);
    expect(COMPETITORS.map((competitor) => competitor.id)).toEqual(['suan-din', 'herblife']);

    for (const competitor of COMPETITORS) {
      expect(competitor.sources.length).toBeGreaterThanOrEqual(4);
      for (const source of competitor.sources) {
        expect(source.endsWith('(สมมุติ)')).toBe(true);
      }
      expect(AGENT_MATERIALS[competitor.id]).toBeDefined();
    }
  });
});

describe('generateResult', () => {
  const suanDin = getCompetitor('suan-din');
  const herblife = getCompetitor('herblife');
  const suanDinResult = generateResult(suanDin, getMaterial('suan-din'), COMPANY);
  const herblifeResult = generateResult(herblife, getMaterial('herblife'), COMPANY);

  it('produces genuinely different outputs for the two competitors', () => {
    expect(suanDinResult.competitorId).toBe('suan-din');
    expect(herblifeResult.competitorId).toBe('herblife');
    expect(suanDinResult.summary[0]?.text).not.toBe(herblifeResult.summary[0]?.text);
    expect(suanDinResult.ideas[0]?.title).not.toBe(herblifeResult.ideas[0]?.title);
    expect(suanDinResult.postImage.headline).not.toBe(herblifeResult.postImage.headline);
    expect(suanDinResult.voiceScript).not.toBe(herblifeResult.voiceScript);
  });

  it.each([
    ['suan-din', suanDinResult],
    ['herblife', herblifeResult],
  ] as const)('builds a complete result for %s', (competitorId, result) => {
    expect(result.summary).toHaveLength(4);
    expect(result.summary.length).toBeGreaterThanOrEqual(3);
    expect(result.summary.length).toBeLessThanOrEqual(5);
    for (const point of result.summary) {
      expect(point.text.trim().length).toBeGreaterThan(0);
      expect(point.source.trim().length).toBeGreaterThan(0);
      expect(point.source.endsWith('(สมมุติ)')).toBe(true);
    }

    expect(result.ideas).toHaveLength(3);
    for (const idea of result.ideas) {
      expect(idea.title.trim().length).toBeGreaterThan(0);
      expect(idea.caption.trim().length).toBeGreaterThan(0);
      expect(idea.audience.trim().length).toBeGreaterThan(0);
      expect(idea.hashtags.length).toBeGreaterThanOrEqual(3);
      expect(idea.hashtags.length).toBeLessThanOrEqual(5);
      for (const tag of idea.hashtags) {
        expect(tag.trim().length).toBeGreaterThan(0);
      }
    }

    expect(result.postImage.competitorId).toBe(competitorId);
    expect(result.postImage.badge.trim().length).toBeGreaterThan(0);
    expect(result.postImage.headline.trim().length).toBeGreaterThan(0);
    expect(result.postImage.subline.trim().length).toBeGreaterThan(0);
    expect(result.postImage.points.length).toBeGreaterThanOrEqual(2);
    expect(result.postImage.points.length).toBeLessThanOrEqual(3);
    expect(result.postImage.footer).toContain(COMPANY.name);
    expect(result.postImage.footer).toContain(COMPANY.product);
    expect(result.postImage.footer.includes('{company}')).toBe(false);
    expect(result.postImage.footer.includes('{product}')).toBe(false);

    expect(result.storyboard).toHaveLength(3);
    expect(result.storyboard.map((scene) => scene.index)).toEqual([1, 2, 3]);
    expect(result.storyboard.map((scene) => scene.time)).toEqual(EXPECTED_TIMES);
    for (const scene of result.storyboard) {
      expect(scene.visual.trim().length).toBeGreaterThan(0);
      expect(scene.voice.trim().length).toBeGreaterThan(0);
    }

    expect(result.voiceScript.trim().length).toBeGreaterThan(0);
  });

  it('returns fresh objects so mutating a result does not change the source material', () => {
    const material = getMaterial('suan-din');
    const result = generateResult(suanDin, material, COMPANY);

    expect(result.summary[0]).not.toBe(material.summary[0]);
    expect(result.ideas[0]).not.toBe(material.ideas[0]);
    expect(result.ideas[0]?.hashtags).not.toBe(material.ideas[0]?.hashtags);
    expect(result.postImage).not.toBe(material.postImage);
    expect(result.storyboard[0]).not.toBe(material.storyboard[0]);
  });

  it('fills company and product into a footer template', () => {
    const material = cloneMaterial(getMaterial('herblife'));
    material.postImage.footer = '{company} · {product} — ทดสอบท้ายภาพ';

    const result = generateResult(herblife, material, COMPANY);
    expect(result.postImage.footer).toBe(`${COMPANY.name} · ${COMPANY.product} — ทดสอบท้ายภาพ`);
  });

  it('appends company and product when the footer has no placeholders', () => {
    const material = cloneMaterial(getMaterial('herblife'));
    material.postImage.footer = 'ท้ายภาพแบบไม่มีตัวแปร';

    const result = generateResult(herblife, material, COMPANY);
    expect(result.postImage.footer).toContain('ท้ายภาพแบบไม่มีตัวแปร');
    expect(result.postImage.footer).toContain(COMPANY.name);
    expect(result.postImage.footer).toContain(COMPANY.product);
  });

  it('throws when the summary count is outside 3 to 5', () => {
    const tooFew = cloneMaterial(getMaterial('suan-din'));
    tooFew.summary = tooFew.summary.slice(0, 2);
    expect(() => generateResult(suanDin, tooFew, COMPANY)).toThrow();

    const tooMany = cloneMaterial(getMaterial('suan-din'));
    tooMany.summary = [
      ...tooMany.summary,
      { text: 'ข้อเพิ่มเติม 1', source: 'เว็บไซต์คู่แข่ง (สมุมติ)' },
      { text: 'ข้อเพิ่มเติม 2', source: 'เว็บไซต์คู่แข่ง (สมุมติ)' },
    ];
    expect(tooMany.summary).toHaveLength(6);
    expect(() => generateResult(suanDin, tooMany, COMPANY)).toThrow();
  });

  it('throws when there are not exactly 3 content ideas', () => {
    const material = cloneMaterial(getMaterial('suan-din'));
    material.ideas = material.ideas.slice(0, 2);
    expect(() => generateResult(suanDin, material, COMPANY)).toThrow();

    const extra = cloneMaterial(getMaterial('suan-din'));
    extra.ideas = [...extra.ideas, extra.ideas[0]!];
    expect(() => generateResult(suanDin, extra, COMPANY)).toThrow();
  });

  it('throws when there are not exactly 3 storyboard scenes', () => {
    const material = cloneMaterial(getMaterial('herblife'));
    material.storyboard = material.storyboard.slice(0, 2);
    expect(() => generateResult(herblife, material, COMPANY)).toThrow();

    const extra = cloneMaterial(getMaterial('herblife'));
    extra.storyboard = [...extra.storyboard, extra.storyboard[0]!];
    expect(() => generateResult(herblife, extra, COMPANY)).toThrow();
  });
});
