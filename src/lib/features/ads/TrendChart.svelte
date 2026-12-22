<script lang="ts">
  import type { DailyPoint } from '$lib/contracts/ads';
  import { formatBaht, formatInt, formatThaiDate, formatThaiShortDate } from '$lib/format/th';

  interface Props {
    daily: DailyPoint[];
  }

  let { daily }: Props = $props();

  const HEIGHT = 260;
  const PAD_TOP = 16;
  const PAD_RIGHT = 14;
  const PAD_BOTTOM = 30;
  const PAD_LEFT = 52;

  // Chart palette mirrors the app.css theme tokens (navy/blue/white).
  const COLOR_BAR = '#2f7bc9';
  const COLOR_LINE = '#0f2137';
  const COLOR_GRID = '#e3e9f1';
  const COLOR_BASELINE = '#c3cddb';
  const COLOR_AXIS_TEXT = '#526175';

  const uid = $props.id();
  const titleId = `trend-title-${uid}`;
  const descId = `trend-desc-${uid}`;

  let measuredWidth = $state(0);
  let width = $derived(measuredWidth > 0 ? Math.max(measuredWidth, 280) : 640);
  let plotWidth = $derived(Math.max(width - PAD_LEFT - PAD_RIGHT, 10));
  const plotHeight = HEIGHT - PAD_TOP - PAD_BOTTOM;

  const NICE_STEPS = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];

  // Round the y-axis ceiling up to a readable step so gridline labels stay whole.
  let scale = $derived.by(() => {
    let maxValue = 0;
    for (const point of daily) {
      if (point.spend > maxValue) maxValue = point.spend;
      if (point.revenue > maxValue) maxValue = point.revenue;
    }
    if (!(maxValue > 0)) return { step: 1, max: 4 };
    const rawStep = maxValue / 4;
    const magnitude = 10 ** Math.floor(Math.log10(rawStep));
    const nice = NICE_STEPS.find((candidate) => candidate * magnitude >= rawStep) ?? 10;
    const step = nice * magnitude;
    return { step, max: step * 4 };
  });

  let yTicks = $derived(
    [0, 1, 2, 3, 4].map((index) => {
      const tick = index * scale.step;
      return {
        tick,
        y: PAD_TOP + plotHeight - (tick / scale.max) * plotHeight,
      };
    }),
  );

  interface GeometryPoint {
    point: DailyPoint;
    cx: number;
    barX: number;
    barY: number;
    barW: number;
    barH: number;
    revenueY: number;
  }

  let geometry = $derived.by<GeometryPoint[]>(() => {
    const count = daily.length;
    if (count === 0) return [];
    const bandWidth = plotWidth / count;
    const barWidth = Math.max(4, Math.min(30, bandWidth * 0.56));
    return daily.map((point, index) => {
      const cx = PAD_LEFT + bandWidth * index + bandWidth / 2;
      const spendHeight = (point.spend / scale.max) * plotHeight;
      const revenueHeight = (point.revenue / scale.max) * plotHeight;
      return {
        point,
        cx,
        barX: cx - barWidth / 2,
        barY: PAD_TOP + plotHeight - spendHeight,
        barW: barWidth,
        barH: point.spend > 0 ? Math.max(spendHeight, 1) : 0,
        revenueY: PAD_TOP + plotHeight - revenueHeight,
      };
    });
  });

  let band = $derived(daily.length > 0 ? plotWidth / daily.length : plotWidth);
  let labelEvery = $derived(Math.max(1, Math.ceil(36 / Math.max(band, 1))));

  function showXLabel(index: number, count: number): boolean {
    if (index % labelEvery === 0) return true;
    if (index === count - 1) {
      return (index % labelEvery) * band >= 30;
    }
    return false;
  }

  let revenuePath = $derived(
    geometry
      .map((item, index) => `${index === 0 ? 'M' : 'L'}${item.cx.toFixed(1)} ${item.revenueY.toFixed(1)}`)
      .join(' '),
  );

  let summary = $derived.by(() => {
    if (daily.length === 0) return '';
    const first = daily[0];
    const last = daily[daily.length - 1];
    if (!first || !last) return '';
    let totalSpend = 0;
    let totalRevenue = 0;
    for (const point of daily) {
      totalSpend += point.spend;
      totalRevenue += point.revenue;
    }
    return `กราฟแท่งแสดงค่าใช้จ่ายและกราฟเส้นแสดงรายได้ต่อวัน ตั้งแต่วันที่ ${formatThaiDate(first.date)} ถึง ${formatThaiDate(last.date)} รวม ${daily.length} วัน ใช้จ่ายรวม ${formatBaht(totalSpend)} รายได้รวม ${formatBaht(totalRevenue)}`;
  });

  let rangeLabel = $derived.by(() => {
    if (daily.length === 0) return '';
    const first = daily[0];
    const last = daily[daily.length - 1];
    if (!first || !last) return '';
    return `${formatThaiDate(first.date)} – ${formatThaiDate(last.date)} · ${formatInt(daily.length)} วัน`;
  });
</script>

<div class="min-w-0">
  <div class="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
    <div class="min-w-0">
      <h2 class="text-base font-semibold text-navy-900 sm:text-lg">แนวโน้มรายวัน</h2>
      {#if rangeLabel}
        <p class="mt-0.5 text-xs text-muted sm:text-sm">{rangeLabel}</p>
      {/if}
    </div>
    <ul class="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted" aria-label="คำอธิบายกราฟ">
      <li class="inline-flex items-center gap-1.5">
        <span class="inline-block h-3 w-3 shrink-0 rounded-sm bg-brand-500" aria-hidden="true"></span>
        ใช้จ่าย (บาท)
      </li>
      <li class="inline-flex items-center gap-1.5">
        <svg width="18" height="8" viewBox="0 0 18 8" aria-hidden="true" class="shrink-0">
          <line x1="1" y1="4" x2="17" y2="4" stroke={COLOR_LINE} stroke-width="2" stroke-linecap="round" />
          <circle cx="9" cy="4" r="2.5" fill="#ffffff" stroke={COLOR_LINE} stroke-width="1.5" />
        </svg>
        รายได้ (บาท)
      </li>
    </ul>
  </div>

  {#if daily.length === 0}
    <p
      class="mt-4 rounded-lg border border-dashed border-border px-4 py-10 text-center text-sm text-muted"
    >
      ไม่มีข้อมูลรายวันในช่วงที่เลือก
    </p>
  {:else}
    <div class="mt-3 w-full min-w-0" bind:clientWidth={measuredWidth}>
      <svg
        viewBox={`0 0 ${width} ${HEIGHT}`}
        width={width}
        height={HEIGHT}
        class="block h-auto w-full"
        role="img"
        aria-labelledby={titleId}
        aria-describedby={descId}
      >
        <title id={titleId}>แนวโน้มค่าใช้จ่ายและรายได้รายวัน</title>
        <desc id={descId}>{summary}</desc>

        {#each yTicks as item (item.tick)}
          <line
            x1={PAD_LEFT}
            x2={PAD_LEFT + plotWidth}
            y1={item.y}
            y2={item.y}
            stroke={item.tick === 0 ? COLOR_BASELINE : COLOR_GRID}
            stroke-width="1"
          />
          <text
            x={PAD_LEFT - 8}
            y={item.y + 4}
            text-anchor="end"
            font-size="11"
            fill={COLOR_AXIS_TEXT}
          >
            {formatInt(item.tick)}
          </text>
        {/each}

        {#each geometry as item (item.point.date)}
          <rect
            class="bar-grow"
            x={item.barX}
            y={item.barY}
            width={item.barW}
            height={item.barH}
            rx={Math.min(3, item.barW / 3)}
            fill={COLOR_BAR}
          >
            <title>{`${formatThaiDate(item.point.date)} · ใช้จ่าย ${formatBaht(item.point.spend)} · รายได้ ${formatBaht(item.point.revenue)} · ผลลัพธ์ ${formatInt(item.point.results)}`}</title>
          </rect>
        {/each}

        <path
          d={revenuePath}
          fill="none"
          stroke={COLOR_LINE}
          stroke-width="2"
          stroke-linejoin="round"
          stroke-linecap="round"
        />

        {#each geometry as item (item.point.date)}
          <circle
            cx={item.cx}
            cy={item.revenueY}
            r="3"
            fill="#ffffff"
            stroke={COLOR_LINE}
            stroke-width="2"
          >
            <title>{`${formatThaiDate(item.point.date)} · รายได้ ${formatBaht(item.point.revenue)}`}</title>
          </circle>
        {/each}

        {#each geometry as item, index (item.point.date)}
          {#if showXLabel(index, geometry.length)}
            <text
              x={item.cx}
              y={HEIGHT - 9}
              text-anchor="middle"
              font-size="11"
              fill={COLOR_AXIS_TEXT}
            >
              {formatThaiShortDate(item.point.date)}
            </text>
          {/if}
        {/each}
      </svg>
    </div>
  {/if}
</div>

<style>
  /* Bars grow from the baseline on mount; geometry and labels are untouched. */
  .bar-grow {
    transform-box: fill-box;
    transform-origin: bottom;
    animation: bar-grow 320ms var(--ease-out-soft, cubic-bezier(0.23, 1, 0.32, 1)) both;
  }

  @keyframes bar-grow {
    from {
      opacity: 0;
      transform: scaleY(0.4);
    }
    to {
      opacity: 1;
      transform: scaleY(1);
    }
  }
</style>
