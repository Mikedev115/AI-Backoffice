<script lang="ts">
  import { onMount } from 'svelte';
  import Button from '$lib/components/Button.svelte';
  import Card from '$lib/components/Card.svelte';
  import Icon from '$lib/components/Icon.svelte';
  import SectionHeading from '$lib/components/SectionHeading.svelte';
  import { notify } from '$lib/components/notice.svelte';
  import type { AdsDataset } from '$lib/contracts/ads';
  import { formatInt, formatThaiDate } from '$lib/format/th';
  import { services } from '$lib/services';
  import CampaignFilter from './CampaignFilter.svelte';
  import CampaignTable from './CampaignTable.svelte';
  import CsvDropzone from './CsvDropzone.svelte';
  import InsightsPanel from './InsightsPanel.svelte';
  import KpiGrid from './KpiGrid.svelte';
  import TrendChart from './TrendChart.svelte';
  import type { UploadFeedback } from './ads-view';

  let dataset = $state<AdsDataset | null>(null);
  let selectedCampaign = $state('all');
  let feedback = $state<UploadFeedback | null>(null);
  let loadingSample = $state(true);

  let rows = $derived(dataset ? services.ads.filterByCampaign(dataset, selectedCampaign) : []);
  let analytics = $derived(services.ads.summarize(rows));

  let loadSequence = 0;

  function applyDataset(next: AdsDataset, announce: boolean): void {
    dataset = next;
    selectedCampaign = 'all';
    feedback = announce
      ? { tone: 'success', message: `โหลดไฟล์ ${next.fileName} แล้ว (${next.rows.length} แถว)` }
      : null;
  }

  async function loadSample(announce: boolean): Promise<void> {
    const sequence = ++loadSequence;
    loadingSample = true;
    const result = await services.ads.loadSample();
    if (sequence !== loadSequence) return;
    loadingSample = false;
    if (result.ok) {
      applyDataset(result.value, announce);
    } else {
      feedback = { tone: 'error', message: result.error.message, details: result.error.details };
    }
  }

  function handleUploaded(next: AdsDataset): void {
    loadSequence += 1;
    loadingSample = false;
    applyDataset(next, true);
  }

  function handleUploadError(message: string, details?: string[]): void {
    // Keep the previous dataset and campaign filter untouched on failure.
    feedback = { tone: 'error', message, details };
  }

  function handleCampaignChange(value: string): void {
    selectedCampaign = value;
  }

  function handleConnect(): void {
    notify(services.backend.require('ads.connect').message);
  }

  onMount(() => {
    void loadSample(false);
  });
</script>

<section class="space-y-6" aria-labelledby="ads-page-title">
  <SectionHeading
    id="ads-page-title"
    level={1}
    title="วิเคราะห์แอด Facebook"
    description="อ่านไฟล์ CSV จาก Facebook Ads Manager แล้วสรุปตัวชี้วัด แนวโน้มรายวัน และข้อสังเกตจากตัวเลขจริงในไฟล์"
  />

  <Card>
    <div class="grid gap-5 lg:grid-cols-[minmax(0,1fr)_16rem]">
      <CsvDropzone
        feedback={feedback}
        disabled={loadingSample}
        onloaded={handleUploaded}
        onerror={handleUploadError}
      />

      <div class="flex min-w-0 flex-col gap-2">
        <Button variant="primary" class="w-full" onclick={handleConnect}>
          <Icon name="chart" size={16} />
          เชื่อมต่อ Facebook Ads
        </Button>
        <Button
          variant="secondary"
          class="w-full"
          disabled={loadingSample}
          onclick={() => void loadSample(true)}
        >
          <Icon name="refresh" size={16} />
          ใช้ไฟล์ตัวอย่าง
        </Button>
        <p class="mt-1 text-xs leading-relaxed text-muted">
          ปุ่มเชื่อมต่อต้องใช้ระบบหลังบ้านจริง เดโมนี้จึงอ่านข้อมูลจากไฟล์ CSV แทน
        </p>
      </div>
    </div>

    {#if dataset}
      <dl class="mt-5 flex flex-wrap gap-x-6 gap-y-2 border-t border-border pt-4 text-sm">
        <div class="flex min-w-0 items-baseline gap-1.5">
          <dt class="shrink-0 text-muted">ไฟล์</dt>
          <dd class="min-w-0 break-all font-medium text-navy-900">{dataset.fileName}</dd>
        </div>
        <div class="flex items-baseline gap-1.5">
          <dt class="text-muted">ช่วงวันที่</dt>
          <dd class="font-medium text-navy-900">
            {formatThaiDate(dataset.dateFrom)} – {formatThaiDate(dataset.dateTo)}
          </dd>
        </div>
        <div class="flex items-baseline gap-1.5">
          <dt class="text-muted">แถว</dt>
          <dd class="font-medium tabular-nums text-navy-900">{formatInt(dataset.rows.length)}</dd>
        </div>
        <div class="flex items-baseline gap-1.5">
          <dt class="text-muted">แคมเปญ</dt>
          <dd class="font-medium tabular-nums text-navy-900">{formatInt(dataset.campaigns.length)}</dd>
        </div>
      </dl>
    {/if}
  </Card>

  {#if !dataset}
    <Card>
      {#if loadingSample}
        <p class="py-6 text-center text-sm text-muted">กำลังโหลดไฟล์ตัวอย่าง…</p>
      {:else}
        <div class="flex flex-col items-center gap-3 py-6 text-center">
          <p class="text-sm text-muted">ยังไม่มีข้อมูลสำหรับวิเคราะห์ ลองโหลดไฟล์ตัวอย่างอีกครั้ง</p>
          <Button variant="secondary" onclick={() => void loadSample(false)}>
            <Icon name="refresh" size={16} />
            โหลดไฟล์ตัวอย่าง
          </Button>
        </div>
      {/if}
    </Card>
  {:else}
    <div class="stagger space-y-6">
      <div class="flex flex-wrap items-end justify-between gap-3">
        <CampaignFilter
          campaigns={dataset.campaigns}
          value={selectedCampaign}
          onchange={handleCampaignChange}
        />
        <p class="text-sm text-muted">
          แสดง <span class="font-medium tabular-nums text-navy-900">{formatInt(rows.length)}</span> จาก
          {formatInt(dataset.rows.length)} แถว
        </p>
      </div>

      <KpiGrid kpi={analytics.kpi} />

      <div class="grid gap-5 lg:grid-cols-3">
        <Card class="min-w-0 lg:col-span-2">
          <TrendChart daily={analytics.daily} />
        </Card>
        <InsightsPanel insights={analytics.insights} />
      </div>

      <Card class="min-w-0">
        <CampaignTable campaigns={analytics.campaigns} />
      </Card>
    </div>
  {/if}
</section>
