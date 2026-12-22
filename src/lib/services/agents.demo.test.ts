import { describe, expect, it } from 'vitest';
import type { AgentRunState } from '$lib/contracts/agents';
import { BACKEND_REQUIRED_MESSAGE } from '$lib/contracts/backend';
import { AGENT_STEPS } from '$lib/core/agents/pipeline';
import { COMPANY } from '$lib/data/company';
import { createAgentsService } from './agents.demo';

function statuses(event: AgentRunState): string[] {
  return event.steps.map((step) => step.status);
}

describe('createAgentsService', () => {
  it('lists the two fictional competitors with their data', async () => {
    const service = createAgentsService({ stepDelayMs: 0 });
    const response = await service.listCompetitors();

    expect(response.ok).toBe(true);
    if (!response.ok) return;
    expect(response.value).toHaveLength(2);
    expect(response.value.map((competitor) => competitor.id)).toEqual(['suan-din', 'herblife']);
    for (const competitor of response.value) {
      expect(competitor.name.trim().length).toBeGreaterThan(0);
      expect(competitor.tagline.trim().length).toBeGreaterThan(0);
      expect(competitor.positioning.trim().length).toBeGreaterThan(0);
      expect(competitor.priceRange.trim().length).toBeGreaterThan(0);
      expect(competitor.sources.length).toBeGreaterThanOrEqual(4);
    }
  });

  it('reports running then done for every step and ends with the attached result', async () => {
    const service = createAgentsService({ stepDelayMs: 0 });
    const events: AgentRunState[] = [];

    const response = await service.run('suan-din', (state) => {
      events.push(state);
    });

    expect(response.ok).toBe(true);
    if (!response.ok) return;

    expect(response.value.competitorId).toBe('suan-din');
    expect(response.value.summary.length).toBeGreaterThanOrEqual(3);
    expect(response.value.postImage.footer).toContain(COMPANY.name);
    expect(response.value.postImage.footer).toContain(COMPANY.product);

    for (const step of AGENT_STEPS) {
      const stepStatuses = events.map(
        (event) => event.steps.find((item) => item.id === step.id)?.status,
      );
      const runningIndex = stepStatuses.indexOf('running');
      const doneIndex = stepStatuses.indexOf('done');
      expect(runningIndex).toBeGreaterThanOrEqual(0);
      expect(doneIndex).toBeGreaterThan(runningIndex);
    }

    const runningOrder = AGENT_STEPS.map((step) =>
      events.findIndex(
        (event) => event.steps.find((item) => item.id === step.id)?.status === 'running',
      ),
    );
    for (let i = 1; i < runningOrder.length; i += 1) {
      expect(runningOrder[i]).toBeGreaterThan(runningOrder[i - 1]!);
    }

    for (const event of events) {
      expect(event.steps).toHaveLength(4);
    }
    expect(events[0]).toBeDefined();
    expect(statuses(events[0]!)).toEqual(['running', 'pending', 'pending', 'pending']);
    expect(statuses(events[1]!)).toEqual(['done', 'pending', 'pending', 'pending']);

    const last = events[events.length - 1];
    expect(last).toBeDefined();
    expect(statuses(last!)).toEqual(['done', 'done', 'done', 'done']);
    expect(last!.result).toEqual(response.value);
  });

  it('changes the result when a different competitor is chosen', async () => {
    const service = createAgentsService({ stepDelayMs: 0 });
    const first = await service.run('suan-din', () => {});
    const second = await service.run('herblife', () => {});

    expect(first.ok).toBe(true);
    expect(second.ok).toBe(true);
    if (!first.ok || !second.ok) return;

    expect(first.value.competitorId).toBe('suan-din');
    expect(second.value.competitorId).toBe('herblife');
    expect(first.value.summary[0]?.text).not.toBe(second.value.summary[0]?.text);
    expect(first.value.ideas[0]?.title).not.toBe(second.value.ideas[0]?.title);
    expect(first.value.postImage.headline).not.toBe(second.value.postImage.headline);
  });

  it('returns ABORTED when the signal is aborted mid-run', async () => {
    const service = createAgentsService({ stepDelayMs: 0 });
    const controller = new AbortController();
    const events: AgentRunState[] = [];

    const response = await service.run(
      'suan-din',
      (state) => {
        events.push(state);
        const running = state.steps.find((step) => step.status === 'running');
        if (running && running.id === 'content') {
          controller.abort();
        }
      },
      controller.signal,
    );

    expect(response.ok).toBe(false);
    if (response.ok) return;
    expect(response.error).toEqual({ code: 'ABORTED', message: 'ยกเลิกการทำงานแล้ว' });

    const last = events[events.length - 1];
    expect(last).toBeDefined();
    expect(last!.steps.find((step) => step.id === 'content')?.status).toBe('running');
    expect(last!.steps.find((step) => step.id === 'image')?.status).toBe('pending');
    expect(last!.steps.find((step) => step.id === 'video')?.status).toBe('pending');
    expect(last!.result).toBeNull();
  });

  it('returns ABORTED without emitting progress when the signal is already aborted', async () => {
    const service = createAgentsService({ stepDelayMs: 0 });
    const controller = new AbortController();
    controller.abort();
    const events: AgentRunState[] = [];

    const response = await service.run('suan-din', (state) => events.push(state), controller.signal);

    expect(response.ok).toBe(false);
    if (response.ok) return;
    expect(response.error.code).toBe('ABORTED');
    expect(response.error.message).toBe('ยกเลิกการทำงานแล้ว');
    expect(events).toHaveLength(0);
  });

  it('returns NOT_FOUND for an unknown competitor id', async () => {
    const service = createAgentsService({ stepDelayMs: 0 });
    const events: AgentRunState[] = [];

    const response = await service.run('not-a-competitor', (state) => events.push(state));

    expect(response.ok).toBe(false);
    if (response.ok) return;
    expect(response.error).toEqual({
      code: 'NOT_FOUND',
      message: 'ไม่พบข้อมูลคู่แข่งที่เลือก',
    });
    expect(events).toHaveLength(0);
  });

  it('returns BACKEND_REQUIRED when publishing to the schedule', async () => {
    const service = createAgentsService({ stepDelayMs: 0 });
    const generated = await service.run('herblife', () => {});
    expect(generated.ok).toBe(true);
    if (!generated.ok) return;

    const response = await service.publishToSchedule(generated.value);
    expect(response.ok).toBe(false);
    if (response.ok) return;
    expect(response.error.code).toBe('BACKEND_REQUIRED');
    expect(response.error.message).toBe(BACKEND_REQUIRED_MESSAGE);
  });
});
