<script lang="ts">
  import type { KpiSummary } from '$lib/contracts/ads';
  import { formatBaht, formatInt, formatPercent, formatRoas } from '$lib/format/th';

  interface Props {
    kpi: KpiSummary;
  }

  let { kpi }: Props = $props();

  let items = $derived([
    { label: 'ใช้จ่ายรวม', value: formatBaht(kpi.spend) },
    { label: 'การแสดงผล', value: formatInt(kpi.impressions) },
    { label: 'คลิก', value: formatInt(kpi.clicks) },
    { label: 'CTR', value: formatPercent(kpi.ctr) },
    { label: 'ผลลัพธ์', value: formatInt(kpi.results) },
    { label: 'ต้นทุนต่อผลลัพธ์', value: formatBaht(kpi.costPerResult, 2) },
    { label: 'ROAS', value: formatRoas(kpi.roas) },
  ]);
</script>

<section aria-label="ตัวชี้วัดหลัก">
  <dl class="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-7">
    {#each items as item, index (item.label)}
      <div
        class={[
          'min-w-0 rounded-xl border border-border bg-white px-4 py-3.5',
          index === items.length - 1 ? 'col-span-2 sm:col-span-1' : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <dt class="text-xs font-medium leading-snug text-muted">{item.label}</dt>
        <dd class="mt-1 text-xl font-semibold tabular-nums leading-tight text-navy-900">
          {item.value}
        </dd>
      </div>
    {/each}
  </dl>
</section>
