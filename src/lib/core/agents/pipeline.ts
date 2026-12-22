import type {
  AgentResult,
  AgentRunState,
  AgentStepId,
  StepState,
  StepStatus,
} from '$lib/contracts/agents';

export interface AgentStepDefinition {
  id: AgentStepId;
  label: string;
}

export const AGENT_STEPS: readonly AgentStepDefinition[] = [
  { id: 'research', label: 'ศึกษาคู่แข่ง' },
  { id: 'content', label: 'คิดคอนเทนต์' },
  { id: 'image', label: 'ภาพโพสต์' },
  { id: 'video', label: 'คลิป + เสียงพากย์' },
];

function cloneSteps(steps: readonly StepState[]): StepState[] {
  return steps.map((step) => ({ ...step }));
}

export function createRun(competitorId: string): AgentRunState {
  return {
    competitorId,
    steps: AGENT_STEPS.map((step) => ({
      id: step.id,
      label: step.label,
      status: 'pending' as const,
    })),
    result: null,
  };
}

function withStepStatus(
  run: AgentRunState,
  id: AgentStepId,
  status: StepStatus,
): AgentRunState {
  return {
    ...run,
    steps: run.steps.map((step) => (step.id === id ? { ...step, status } : { ...step })),
  };
}

export function startStep(run: AgentRunState, id: AgentStepId): AgentRunState {
  return withStepStatus(run, id, 'running');
}

export function finishStep(run: AgentRunState, id: AgentStepId): AgentRunState {
  return withStepStatus(run, id, 'done');
}

export function isRunComplete(run: AgentRunState): boolean {
  return (
    run.steps.length === AGENT_STEPS.length &&
    run.steps.every((step) => step.status === 'done')
  );
}

export function attachResult(run: AgentRunState, result: AgentResult): AgentRunState {
  return {
    ...run,
    steps: cloneSteps(run.steps),
    result,
  };
}
