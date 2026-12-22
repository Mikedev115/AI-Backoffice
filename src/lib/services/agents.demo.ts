import type {
  AgentResult,
  AgentRunState,
  Competitor,
  MarketingAgentService,
} from '$lib/contracts/agents';
import type { Result } from '$lib/contracts/common';
import { generateResult } from '$lib/core/agents/generate';
import {
  AGENT_STEPS,
  attachResult,
  createRun,
  finishStep,
  startStep,
} from '$lib/core/agents/pipeline';
import { AGENT_MATERIALS, COMPETITORS } from '$lib/data/agents';
import { COMPANY } from '$lib/data/company';
import { demoBackendGate } from './backend.demo';

const DEFAULT_STEP_DELAY_MS = 700;

const ABORTED_ERROR = { code: 'ABORTED', message: 'ยกเลิกการทำงานแล้ว' } as const;
const NOT_FOUND_ERROR = { code: 'NOT_FOUND', message: 'ไม่พบข้อมูลคู่แข่งที่เลือก' } as const;

function wait(ms: number, signal?: AbortSignal): Promise<boolean> {
  return new Promise((resolve) => {
    if (signal?.aborted) {
      resolve(false);
      return;
    }

    let settled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    function finish(completed: boolean): void {
      if (settled) return;
      settled = true;
      if (timer !== undefined) {
        clearTimeout(timer);
      }
      signal?.removeEventListener('abort', onAbort);
      resolve(completed);
    }

    function onAbort(): void {
      finish(false);
    }

    timer = setTimeout(() => finish(!signal?.aborted), Math.max(0, ms));
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

function cloneCompetitor(competitor: Competitor): Competitor {
  return {
    ...competitor,
    channels: [...competitor.channels],
    facts: [...competitor.facts],
    sources: [...competitor.sources],
  };
}

export function createAgentsService(options?: { stepDelayMs?: number }): MarketingAgentService {
  const requestedDelay = options?.stepDelayMs;
  const stepDelayMs =
    requestedDelay !== undefined && Number.isFinite(requestedDelay)
      ? Math.max(0, requestedDelay)
      : DEFAULT_STEP_DELAY_MS;

  return {
    async listCompetitors(): Promise<Result<Competitor[]>> {
      return { ok: true, value: COMPETITORS.map(cloneCompetitor) };
    },

    async run(
      competitorId: string,
      onProgress: (state: AgentRunState) => void,
      signal?: AbortSignal,
    ): Promise<Result<AgentResult>> {
      const competitor = COMPETITORS.find((item) => item.id === competitorId);
      const material = AGENT_MATERIALS[competitorId];
      if (!competitor || !material) {
        return { ok: false, error: { ...NOT_FOUND_ERROR } };
      }

      if (signal?.aborted) {
        return { ok: false, error: { ...ABORTED_ERROR } };
      }

      let state = createRun(competitorId);

      for (const step of AGENT_STEPS) {
        if (signal?.aborted) {
          return { ok: false, error: { ...ABORTED_ERROR } };
        }

        state = startStep(state, step.id);
        onProgress(state);

        const waited = await wait(stepDelayMs, signal);
        if (!waited || signal?.aborted) {
          return { ok: false, error: { ...ABORTED_ERROR } };
        }

        state = finishStep(state, step.id);
        onProgress(state);
      }

      if (signal?.aborted) {
        return { ok: false, error: { ...ABORTED_ERROR } };
      }

      const result = generateResult(competitor, material, COMPANY);
      state = attachResult(state, result);
      onProgress(state);

      return { ok: true, value: result };
    },

    async publishToSchedule(_result: AgentResult): Promise<Result<never>> {
      return {
        ok: false,
        error: demoBackendGate.require('agents.publish'),
      };
    },
  };
}
