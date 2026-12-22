import { describe, expect, it } from 'vitest';
import type { AgentResult, AgentRunState } from '$lib/contracts/agents';
import {
  AGENT_STEPS,
  attachResult,
  createRun,
  finishStep,
  isRunComplete,
  startStep,
} from './pipeline';

const sampleResult: AgentResult = {
  competitorId: 'suan-din',
  summary: [{ text: 'สรุปตัวอย่าง', source: 'เว็บไซต์คู่แข่ง (สมุมติ)' }],
  ideas: [
    {
      title: 'ไอเดียตัวอย่าง',
      caption: 'แคปชันตัวอย่าง',
      hashtags: ['#หนึ่ง', '#สอง', '#สาม'],
      audience: 'กลุ่มเป้าหมายตัวอย่าง',
    },
  ],
  postImage: {
    competitorId: 'suan-din',
    badge: 'ป้ายตัวอย่าง',
    headline: 'หัวข้อตัวอย่าง',
    subline: 'คำบรรยายตัวอย่าง',
    points: ['ข้อหนึ่ง', 'ข้อสอง'],
    footer: 'ท้ายภาพตัวอย่าง',
  },
  storyboard: [
    { index: 1, time: '0:00–0:05', visual: 'ภาพตัวอย่าง', voice: 'เสียงตัวอย่าง' },
  ],
  voiceScript: 'บทพากย์ตัวอย่าง',
};

function completeAllSteps(run: AgentRunState): AgentRunState {
  let current = run;
  for (const step of AGENT_STEPS) {
    current = startStep(current, step.id);
    current = finishStep(current, step.id);
  }
  return current;
}

describe('AGENT_STEPS', () => {
  it('lists the four steps in the required order with Thai labels', () => {
    expect(AGENT_STEPS.map((step) => step.id)).toEqual([
      'research',
      'content',
      'image',
      'video',
    ]);
    expect(AGENT_STEPS.map((step) => step.label)).toEqual([
      'ศึกษาคู่แข่ง',
      'คิดคอนเทนต์',
      'ภาพโพสต์',
      'คลิป + เสียงพากย์',
    ]);
  });
});

describe('createRun', () => {
  it('creates a run with all four steps pending and no result', () => {
    const run = createRun('suan-din');

    expect(run.competitorId).toBe('suan-din');
    expect(run.result).toBeNull();
    expect(run.steps).toHaveLength(4);
    expect(run.steps.every((step) => step.status === 'pending')).toBe(true);
    expect(run.steps.map((step) => step.id)).toEqual(AGENT_STEPS.map((step) => step.id));
    expect(run.steps.map((step) => step.label)).toEqual(AGENT_STEPS.map((step) => step.label));
  });
});

describe('startStep and finishStep', () => {
  it('moves a step from pending to running to done without mutating the input', () => {
    const initial = createRun('herblife');

    const running = startStep(initial, 'research');
    expect(running).not.toBe(initial);
    expect(running.steps[0]?.status).toBe('running');
    expect(initial.steps[0]?.status).toBe('pending');

    const done = finishStep(running, 'research');
    expect(done).not.toBe(running);
    expect(done.steps[0]?.status).toBe('done');
    expect(running.steps[0]?.status).toBe('running');
    expect(done.steps.slice(1).every((step) => step.status === 'pending')).toBe(true);
  });

  it('keeps previous snapshots intact while stepping through the run in order', () => {
    let run = createRun('suan-din');
    const snapshots: string[][] = [];

    for (const step of AGENT_STEPS) {
      run = startStep(run, step.id);
      snapshots.push(run.steps.map((item) => item.status));
      run = finishStep(run, step.id);
      snapshots.push(run.steps.map((item) => item.status));
    }

    expect(snapshots[0]).toEqual(['running', 'pending', 'pending', 'pending']);
    expect(snapshots[1]).toEqual(['done', 'pending', 'pending', 'pending']);
    expect(snapshots[2]).toEqual(['done', 'running', 'pending', 'pending']);
    expect(snapshots[6]).toEqual(['done', 'done', 'done', 'running']);
    expect(snapshots[7]).toEqual(['done', 'done', 'done', 'done']);
  });
});

describe('isRunComplete', () => {
  it('is false until every step is done', () => {
    let run = createRun('suan-din');
    expect(isRunComplete(run)).toBe(false);

    for (const step of AGENT_STEPS) {
      run = startStep(run, step.id);
      expect(isRunComplete(run)).toBe(false);
      run = finishStep(run, step.id);
    }

    expect(isRunComplete(run)).toBe(true);
  });
});

describe('attachResult', () => {
  it('attaches the result immutably', () => {
    const finished = completeAllSteps(createRun('suan-din'));

    const withResult = attachResult(finished, sampleResult);
    expect(withResult).not.toBe(finished);
    expect(withResult.result).toBe(sampleResult);
    expect(finished.result).toBeNull();
    expect(withResult.steps.map((step) => step.status)).toEqual([
      'done',
      'done',
      'done',
      'done',
    ]);
    expect(isRunComplete(withResult)).toBe(true);
  });
});
