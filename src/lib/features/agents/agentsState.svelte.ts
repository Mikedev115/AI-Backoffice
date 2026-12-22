import { notify } from '$lib/components/notice.svelte';
import type {
  AgentResult,
  AgentRunState,
  Competitor,
  StepState,
} from '$lib/contracts/agents';
import { services } from '$lib/services';

const INITIAL_STEPS: readonly StepState[] = [
  { id: 'research', label: 'ศึกษาคู่แข่ง', status: 'pending' },
  { id: 'content', label: 'คิดคอนเทนต์', status: 'pending' },
  { id: 'image', label: 'ภาพโพสต์', status: 'pending' },
  { id: 'video', label: 'คลิป + เสียงพากย์', status: 'pending' },
];

function createInitialSteps(): StepState[] {
  return INITIAL_STEPS.map((step) => ({ ...step }));
}

export class AgentsState {
  competitors = $state<Competitor[]>([]);
  loadingCompetitors = $state(true);
  loadError = $state<string | null>(null);
  selectedId = $state('');
  steps = $state<StepState[]>(createInitialSteps());
  running = $state(false);
  result = $state<AgentResult | null>(null);
  runError = $state<string | null>(null);
  publishing = $state(false);

  private controller: AbortController | null = null;
  private runToken = 0;
  private disposed = false;

  get selectedCompetitor(): Competitor | undefined {
    return this.competitors.find((competitor) => competitor.id === this.selectedId);
  }

  async loadCompetitors(): Promise<void> {
    this.loadingCompetitors = true;
    this.loadError = null;
    const response = await services.agents.listCompetitors();
    if (this.disposed) return;
    this.loadingCompetitors = false;
    if (!response.ok) {
      this.loadError = response.error.message;
      return;
    }
    this.competitors = response.value;
    const stillAvailable = response.value.some(
      (competitor) => competitor.id === this.selectedId,
    );
    if (!stillAvailable) {
      this.cancelRun();
      this.resetRun();
      this.selectedId = response.value[0]?.id ?? '';
    }
  }

  select(id: string): void {
    if (id === this.selectedId) return;
    this.cancelRun();
    this.selectedId = id;
    this.resetRun();
  }

  async start(): Promise<void> {
    if (this.running || !this.selectedId || this.loadingCompetitors) return;

    if (this.controller) {
      this.controller.abort();
      this.controller = null;
    }
    const controller = new AbortController();
    this.controller = controller;
    this.runToken += 1;
    const token = this.runToken;
    const competitorId = this.selectedId;

    this.resetRun();
    this.running = true;

    const response = await services.agents.run(
      competitorId,
      (state: AgentRunState) => {
        if (token !== this.runToken) return;
        this.steps = state.steps.map((step) => ({ ...step }));
        if (state.result) {
          this.result = state.result;
        }
      },
      controller.signal,
    );

    if (token !== this.runToken) return;

    this.controller = null;
    this.running = false;

    if (response.ok) {
      this.result = response.value;
    } else {
      this.runError = response.error.message;
      this.steps = createInitialSteps();
    }
  }

  async publish(): Promise<void> {
    if (!this.result || this.publishing) return;
    this.publishing = true;
    const response = await services.agents.publishToSchedule(this.result);
    this.publishing = false;
    if (!response.ok) {
      notify(response.error.message);
    }
  }

  dispose(): void {
    this.disposed = true;
    this.cancelRun();
  }

  private resetRun(): void {
    this.steps = createInitialSteps();
    this.result = null;
    this.runError = null;
  }

  private cancelRun(): void {
    this.runToken += 1;
    if (this.controller) {
      this.controller.abort();
      this.controller = null;
    }
    this.running = false;
  }
}
