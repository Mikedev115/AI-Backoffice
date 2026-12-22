<script lang="ts">
  import { onMount } from 'svelte';
  import Button from '$lib/components/Button.svelte';
  import Card from '$lib/components/Card.svelte';
  import Icon from '$lib/components/Icon.svelte';
  import SectionHeading from '$lib/components/SectionHeading.svelte';
  import type { StepStatus } from '$lib/contracts/agents';
  import IdeaCards from './IdeaCards.svelte';
  import PostImage from './PostImage.svelte';
  import ResultSummary from './ResultSummary.svelte';
  import Storyboard from './Storyboard.svelte';
  import { AgentsState } from './agentsState.svelte';

  const state = new AgentsState();

  const statusText: Record<StepStatus, string> = {
    pending: 'รอ',
    running: 'กำลังทำ',
    done: 'เสร็จ',
  };

  onMount(() => {
    void state.loadCompetitors();
    return () => state.dispose();
  });
</script>

<section aria-labelledby="agents-page-title" class="space-y-6 sm:space-y-8">
  <SectionHeading
    id="agents-page-title"
    level={1}
    title="ทีม Agent การตลาด"
    description="เลือกคู่แข่งตัวอย่างเพื่อให้ทีม agent ศึกษาข้อมูล คิดคอนเทนต์ ออกแบบภาพโพสต์ และร่างสตอรีบอร์ดคลิปพร้อมเสียงพากย์"
  />

  <Card>
    <fieldset class="min-w-0">
      <legend class="text-base font-semibold text-navy-900 sm:text-lg">เลือกคู่แข่ง</legend>
      <p class="mt-1 text-sm text-muted">คู่แข่งทั้งสองรายเป็นข้อมูลสมมุติสำหรับสาธิต</p>

      {#if state.loadingCompetitors}
        <p class="mt-4 flex items-center gap-2 text-sm text-muted" role="status">
          <svg
            class="h-4 w-4 animate-spin text-brand-600"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-opacity="0.25" stroke-width="3" />
            <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" stroke-width="3" stroke-linecap="round" />
          </svg>
          กำลังโหลดรายชื่อคู่แข่ง...
        </p>
      {:else if state.loadError}
        <div
          class="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800"
          role="alert"
        >
          <span class="min-w-0">{state.loadError}</span>
          <Button variant="secondary" onclick={() => void state.loadCompetitors()}>
            ลองใหม่
          </Button>
        </div>
      {:else}
        <div class="mt-4 grid gap-3 sm:grid-cols-2">
          {#each state.competitors as competitor (competitor.id)}
            <label class="relative block cursor-pointer transition-transform duration-150 active:scale-[0.99]">
              <input
                type="radio"
                name="competitor"
                value={competitor.id}
                checked={state.selectedId === competitor.id}
                onchange={() => state.select(competitor.id)}
                class="peer absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0"
              />
              <span
                class="flex h-full flex-col rounded-xl border border-border bg-white p-4 transition-colors hover:border-brand-500 peer-checked:border-brand-500 peer-checked:bg-brand-50 peer-focus-visible:ring-2 peer-focus-visible:ring-brand-500 peer-focus-visible:ring-offset-2"
              >
                <span class="flex items-start justify-between gap-3">
                  <span class="text-base font-semibold text-navy-900">{competitor.name}</span>
                  <span
                    class="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full border-2 {state.selectedId ===
                    competitor.id
                      ? 'border-brand-600'
                      : 'border-border'}"
                    aria-hidden="true"
                  >
                    {#if state.selectedId === competitor.id}
                      <span class="h-2 w-2 rounded-full bg-brand-600"></span>
                    {/if}
                  </span>
                </span>
                <span class="mt-1 text-sm text-muted">{competitor.tagline}</span>
                <span class="mt-2 text-sm text-ink">{competitor.positioning}</span>
                <span
                  class="mt-3 w-fit rounded-full border border-border bg-white px-2.5 py-1 text-xs font-medium text-navy-800"
                >
                  ราคา: {competitor.priceRange}
                </span>
              </span>
            </label>
          {/each}
        </div>
      {/if}
    </fieldset>

    <div class="mt-5 flex flex-wrap items-center gap-3 border-t border-border pt-4">
      <Button
        onclick={() => void state.start()}
        disabled={state.running || state.loadingCompetitors || !state.selectedId}
        aria-busy={state.running}
      >
        <Icon name="play" size={16} />
        เริ่มทำงาน
      </Button>
      <p class="text-sm text-muted" role="status">
        {#if state.running}
          กำลังทำงานทีละขั้น กรุณารอสักครู่...
        {:else if state.selectedCompetitor}
          คู่แข่งที่เลือก: {state.selectedCompetitor.name}
        {:else}
          เลือกคู่แข่งก่อนเริ่มทำงาน
        {/if}
      </p>
    </div>
  </Card>

  <Card>
    <SectionHeading
      level={2}
      title="ความคืบหน้า"
      description="สถานะการทำงาน 4 ขั้นของทีม agent"
    />

    <ol class="mt-4 space-y-2.5" aria-live="polite">
      {#each state.steps as step, index (step.id)}
        <li
          class="flex items-center gap-3 rounded-xl border px-3.5 py-3 transition-colors duration-200 sm:px-4 {step.status ===
          'running'
            ? 'border-brand-500 bg-brand-50'
            : 'border-border bg-white'}"
        >
          {#key step.status}
            <span
              class="motion-pop grid h-8 w-8 shrink-0 place-items-center rounded-full border {step.status ===
              'done'
                ? 'border-brand-600 bg-brand-600 text-white'
                : step.status === 'running'
                  ? 'border-brand-500 bg-white text-brand-600'
                  : 'border-border bg-surface text-muted'}"
              aria-hidden="true"
            >
              {#if step.status === 'done'}
                <Icon name="check" size={16} strokeWidth={2.25} />
              {:else if step.status === 'running'}
                <svg class="h-[18px] w-[18px] animate-spin" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-opacity="0.25" stroke-width="3" />
                  <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" stroke-width="3" stroke-linecap="round" />
                </svg>
              {:else}
                <svg class="h-2.5 w-2.5" viewBox="0 0 10 10" fill="currentColor">
                  <circle cx="5" cy="5" r="4" />
                </svg>
              {/if}
            </span>
          {/key}
          <span class="min-w-0 flex-1">
            <span class="block text-xs text-muted">ขั้นที่ {index + 1}</span>
            <span class="block text-sm font-medium text-navy-900 sm:text-base">{step.label}</span>
          </span>
          <span
            class="shrink-0 text-sm font-medium {step.status === 'running'
              ? 'text-brand-600'
              : step.status === 'done'
                ? 'text-navy-900'
                : 'text-muted'}"
          >
            {statusText[step.status]}
          </span>
        </li>
      {/each}
    </ol>

    {#if state.runError}
      <div
        class="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        role="alert"
      >
        <Icon name="alert" size={18} class="mt-0.5" />
        <p class="min-w-0">{state.runError}</p>
      </div>
    {/if}
  </Card>

  {#if state.result}
    <div class="space-y-8">
      <div class="motion-fade flex flex-wrap items-center gap-2">
        <span
          class="inline-flex items-center rounded-full border border-brand-100 bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-600"
        >
          ทำงานครบ 4 ขั้นแล้ว
        </span>
        <span class="text-sm text-muted">ผลลัพธ์จากคู่แข่งที่เลือกพร้อมนำไปใช้ต่อ</span>
      </div>

      <ResultSummary
        points={state.result.summary}
        competitorName={state.selectedCompetitor?.name ?? ''}
      />

      <IdeaCards ideas={state.result.ideas} />

      <div class="grid gap-6 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
        <PostImage spec={state.result.postImage} />
        <Storyboard scenes={state.result.storyboard} voiceScript={state.result.voiceScript} />
      </div>

      <div class="motion-fade flex flex-wrap items-center gap-3 border-t border-border pt-5">
        <Button
          variant="secondary"
          onclick={() => void state.publish()}
          disabled={state.publishing}
        >
          <Icon name="send" size={16} />
          ส่งเข้าตารางโพสต์
        </Button>
        <p class="text-xs text-muted">การส่งเข้าตารางโพสต์ต้องเชื่อมต่อระบบหลังบ้านก่อน</p>
      </div>
    </div>
  {/if}
</section>
