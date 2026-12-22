<script lang="ts">
  import Button from '$lib/components/Button.svelte';
  import Icon from '$lib/components/Icon.svelte';
  import type { AdsDataset } from '$lib/contracts/ads';
  import { services } from '$lib/services';
  import type { UploadFeedback } from './ads-view';

  interface Props {
    feedback: UploadFeedback | null;
    disabled?: boolean;
    onloaded: (dataset: AdsDataset) => void;
    onerror: (message: string, details?: string[]) => void;
  }

  let { feedback, disabled = false, onloaded, onerror }: Props = $props();

  let inputEl: HTMLInputElement | undefined = $state();
  let dragDepth = $state(0);
  let reading = $state(false);
  let isDragging = $derived(dragDepth > 0 && !disabled && !reading);

  function handleFile(file: File | undefined | null): void {
    if (!file || reading || disabled) return;
    reading = true;

    const reader = new FileReader();
    reader.onerror = () => {
      reading = false;
      onerror('อ่านไฟล์ไม่สำเร็จ — กรุณาลองเลือกไฟล์อีกครั้ง');
    };
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      services.ads
        .parseCsv(text, file.name)
        .then((result) => {
          reading = false;
          if (result.ok) {
            onloaded(result.value);
          } else {
            onerror(result.error.message, result.error.details);
          }
        })
        .catch(() => {
          reading = false;
          onerror('ประมวลผลไฟล์ไม่สำเร็จ — กรุณาลองใหม่อีกครั้ง');
        });
    };
    reader.readAsText(file);
  }

  function handleInputChange(event: Event): void {
    const input = event.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    handleFile(file);
    input.value = '';
  }

  function handleDragEnter(event: DragEvent): void {
    event.preventDefault();
    if (disabled || reading) return;
    dragDepth += 1;
  }

  function handleDragOver(event: DragEvent): void {
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy';
  }

  function handleDragLeave(event: DragEvent): void {
    event.preventDefault();
    dragDepth = Math.max(0, dragDepth - 1);
  }

  function handleDrop(event: DragEvent): void {
    event.preventDefault();
    dragDepth = 0;
    if (disabled || reading) return;
    handleFile(event.dataTransfer?.files?.[0]);
  }
</script>

<div class="min-w-0">
  <div
    class={[
      'flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-6 text-center transition-colors sm:px-6',
      isDragging ? 'border-brand-500 bg-brand-50' : 'border-border bg-surface/60',
    ].join(' ')}
    role="group"
    aria-label="อัปโหลดไฟล์ CSV"
    ondragenter={handleDragEnter}
    ondragover={handleDragOver}
    ondragleave={handleDragLeave}
    ondrop={handleDrop}
  >
    <span class="grid h-10 w-10 place-items-center rounded-full bg-brand-50 text-brand-600">
      <Icon name="upload" size={20} />
    </span>
    <p class="mt-3 text-sm font-medium text-navy-900">ลากไฟล์ CSV มาวางที่นี่</p>
    <p class="mt-1 text-xs text-muted">
      หรือเลือกไฟล์จากเครื่อง ไฟล์จะถูกอ่านในเบราว์เซอร์เท่านั้น ไม่มีการอัปโหลดขึ้นเซิร์ฟเวอร์
    </p>
    <div class="mt-3">
      <Button variant="secondary" disabled={disabled || reading} onclick={() => inputEl?.click()}>
        <Icon name="file" size={16} />
        {reading ? 'กำลังอ่านไฟล์…' : 'เลือกไฟล์ CSV'}
      </Button>
    </div>
    <input
      bind:this={inputEl}
      type="file"
      accept=".csv,text/csv"
      class="hidden"
      tabindex="-1"
      aria-hidden="true"
      disabled={disabled || reading}
      onchange={handleInputChange}
    />
  </div>

  <p class="mt-2 break-words text-xs text-muted">
    คอลัมน์ที่ต้องมี:
    <span class="font-mono text-[11px] text-navy-700">
      date, campaign_name, ad_set_name, spend, impressions, reach, clicks, results, revenue
    </span>
  </p>

  {#if feedback}
    {#if feedback.tone === 'error'}
      <div
        role="alert"
        class="motion-rise mt-3 flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-sm text-amber-900"
      >
        <span class="mt-0.5 shrink-0 text-amber-700">
          <Icon name="alert" size={18} />
        </span>
        <div class="min-w-0 flex-1 break-words">
          <p class="font-medium">{feedback.message}</p>
          {#if feedback.details && feedback.details.length > 0}
            <ul class="mt-1 list-inside list-disc text-xs">
              {#each feedback.details as detail (detail)}
                <li>{detail}</li>
              {/each}
            </ul>
          {/if}
        </div>
      </div>
    {:else}
      <p role="status" class="motion-rise mt-3 flex items-start gap-2 text-sm text-emerald-800">
        <span class="mt-0.5 shrink-0"><Icon name="check-circle" size={16} /></span>
        <span class="min-w-0 break-words">{feedback.message}</span>
      </p>
    {/if}
  {/if}
</div>
