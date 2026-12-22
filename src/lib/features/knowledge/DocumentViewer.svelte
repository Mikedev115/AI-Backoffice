<script lang="ts">
  import { tick } from 'svelte';
  import Badge from '$lib/components/Badge.svelte';
  import Button from '$lib/components/Button.svelte';
  import Icon from '$lib/components/Icon.svelte';
  import Modal from '$lib/components/Modal.svelte';
  import type { KnowledgeDocument } from '$lib/contracts/knowledge';
  import { downloadDocument } from './download';

  interface Props {
    doc: KnowledgeDocument | null;
    highlightHeading?: string;
    onclose: () => void;
  }

  let { doc, highlightHeading = '', onclose }: Props = $props();

  let contentEl: HTMLDivElement | undefined = $state();

  $effect(() => {
    const isOpen = doc !== null;
    const heading = highlightHeading;
    if (!isOpen) return;
    void tick().then(() => {
      const target = contentEl?.querySelector<HTMLElement>('[data-highlighted="true"]');
      if (target) {
        target.scrollIntoView({ block: 'start' });
      } else if (heading && contentEl) {
        contentEl.scrollTop = 0;
      }
    });
  });

  function handleDownload(): void {
    if (doc) downloadDocument(doc);
  }
</script>

<Modal open={doc !== null} title={doc ? doc.title : 'รายละเอียดเอกสาร'} {onclose}>
  {#if doc}
    <div bind:this={contentEl} class="space-y-4">
      <div class="flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <Badge tone="brand">{doc.category}</Badge>
        <span class="break-all text-xs text-muted">{doc.filename}</span>
      </div>

      {#if doc.sections.length === 0}
        <p class="text-sm text-muted">เอกสารนี้ยังไม่มีเนื้อหาหัวข้อ</p>
      {:else}
        {#each doc.sections as section, index (`${section.heading}-${index}`)}
          <section
            class={[
              'rounded-lg border px-3 py-3',
              section.heading === highlightHeading
                ? 'border-brand-100 bg-brand-50'
                : 'border-transparent',
            ].join(' ')}
            data-highlighted={section.heading === highlightHeading ? 'true' : undefined}
          >
            <div class="flex flex-wrap items-center gap-2">
              <h3 class="text-base font-semibold text-navy-900">{section.heading}</h3>
              {#if section.heading === highlightHeading}
                <Badge tone="brand">หัวข้อที่อ้างอิง</Badge>
              {/if}
            </div>
            <p class="mt-2 whitespace-pre-line break-words text-sm leading-relaxed text-ink">
              {section.body}
            </p>
          </section>
        {/each}
      {/if}
    </div>
  {/if}

  {#snippet footer()}
    {#if doc}
      <Button variant="secondary" onclick={handleDownload}>
        <Icon name="download" size={16} />
        ดาวน์โหลด
      </Button>
      <Button variant="primary" onclick={onclose}>ปิด</Button>
    {/if}
  {/snippet}
</Modal>
