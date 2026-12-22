<script lang="ts">
  import Card from '$lib/components/Card.svelte';
  import Icon from '$lib/components/Icon.svelte';
  import type { IconName } from '$lib/components/Icon.svelte';
  import type { Insight } from '$lib/contracts/ads';

  interface Props {
    insights: Insight[];
  }

  let { insights }: Props = $props();

  const toneStyles: Record<Insight['tone'], { badge: string; icon: IconName; label: string }> = {
    positive: { badge: 'bg-emerald-50 text-emerald-700', icon: 'check-circle', label: 'จุดเด่น' },
    warning: { badge: 'bg-amber-50 text-amber-700', icon: 'alert', label: 'ควรระวัง' },
    neutral: { badge: 'bg-brand-50 text-brand-600', icon: 'info', label: 'ภาพรวม' },
  };

  let items = $derived(
    insights.map((insight, index) => ({
      key: `${insight.tone}-${index}`,
      text: insight.text,
      style: toneStyles[insight.tone],
    })),
  );
</script>

<Card class="min-w-0">
  <h2 class="text-base font-semibold text-navy-900 sm:text-lg">สิ่งที่ข้อมูลบอก</h2>
  <p class="mt-1 text-xs text-muted sm:text-sm">สรุปอัตโนมัติจากตัวเลขในไฟล์ล่าสุด</p>

  {#if insights.length === 0}
    <p class="mt-4 text-sm text-muted">ยังไม่มีข้อสรุปจากข้อมูลชุดนี้</p>
  {:else}
    <ul class="mt-4 space-y-4">
      {#each items as item (item.key)}
        <li class="flex items-start gap-3">
          <span
            class="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full {item.style.badge}"
            aria-hidden="true"
          >
            <Icon name={item.style.icon} size={16} />
          </span>
          <div class="min-w-0">
            <p class="text-xs font-medium text-muted">{item.style.label}</p>
            <p class="mt-0.5 text-sm leading-relaxed text-ink">{item.text}</p>
          </div>
        </li>
      {/each}
    </ul>
  {/if}
</Card>
