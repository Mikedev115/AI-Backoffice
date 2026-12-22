<script lang="ts">
  import type { CompetitorPoint } from '$lib/contracts/agents';
  import SectionHeading from '$lib/components/SectionHeading.svelte';

  interface Props {
    points: CompetitorPoint[];
    competitorName?: string;
  }

  let { points, competitorName = '' }: Props = $props();
</script>

<section aria-labelledby="summary-heading" class="motion-rise min-w-0">
  <SectionHeading
    id="summary-heading"
    level={2}
    title="สรุปคู่แข่ง"
    description={competitorName
      ? `ประเด็นสำคัญ ${points.length} ข้อของ ${competitorName} พร้อมแหล่งอ้างอิงสมมุติ`
      : `ประเด็นสำคัญ ${points.length} ข้อ พร้อมแหล่งอ้างอิงสมมุติ`}
  />
  <div class="mt-4 rounded-xl border border-border bg-white p-5 sm:p-6">
    <ol class="space-y-4">
      {#each points as point, index (index)}
        <li class="flex gap-3">
          <span
            class="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand-50 text-xs font-semibold text-brand-600"
            aria-hidden="true"
          >
            {index + 1}
          </span>
          <div class="min-w-0">
            <p class="text-sm leading-relaxed text-ink sm:text-base">{point.text}</p>
            <p class="mt-1.5">
              <span
                class="inline-block max-w-full break-words rounded-md border border-border bg-surface px-2.5 py-0.5 text-xs text-muted"
              >
                แหล่งอ้างอิง: {point.source}
              </span>
            </p>
          </div>
        </li>
      {/each}
    </ol>
  </div>
</section>
