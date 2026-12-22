<script lang="ts">
  import Badge from '$lib/components/Badge.svelte';
  import Button from '$lib/components/Button.svelte';
  import Icon from '$lib/components/Icon.svelte';
  import type { KnowledgeDocument } from '$lib/contracts/knowledge';

  interface Props {
    docs: KnowledgeDocument[];
    loading: boolean;
    error: string;
    onopen: (doc: KnowledgeDocument) => void;
    onupload: () => void;
  }

  let { docs, loading, error, onopen, onupload }: Props = $props();

  let expanded = $state(false);

  const groups = $derived.by(() => {
    const map = new Map<string, KnowledgeDocument[]>();
    for (const doc of docs) {
      const existing = map.get(doc.category);
      if (existing) existing.push(doc);
      else map.set(doc.category, [doc]);
    }
    return Array.from(map, ([category, items]) => ({ category, items }));
  });
</script>

<aside aria-label="ไฟล์ในคลังความรู้" class="min-w-0">
  <div class="rounded-xl border border-border bg-white p-4 sm:p-5">
    <div class="flex items-center justify-between gap-3">
      <h2 class="text-base font-semibold text-navy-900">ไฟล์ในคลัง</h2>
      {#if !loading && !error}
        <Badge tone="neutral">{docs.length} ไฟล์</Badge>
      {/if}
    </div>

    <button
      type="button"
      class="press mt-3 flex w-full items-center justify-between gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-left text-sm font-medium text-navy-800 transition-colors hover:border-brand-500 hover:bg-brand-50 lg:hidden"
      aria-expanded={expanded}
      aria-controls="knowledge-file-list"
      onclick={() => (expanded = !expanded)}
    >
      <span class="inline-flex items-center gap-2">
        <Icon name="file" size={18} />
        {expanded ? 'ซ่อนไฟล์ในคลัง' : 'ดูไฟล์ในคลัง'}
      </span>
      <Icon
        name="chevron-right"
        size={16}
        class={expanded ? 'rotate-90 transition-transform duration-200' : 'transition-transform duration-200'}
      />
    </button>

    <div id="knowledge-file-list" class={expanded ? 'mt-3 block' : 'mt-3 hidden lg:block'}>
      {#if loading}
        <p class="rounded-lg bg-surface px-3 py-4 text-sm text-muted" role="status">
          กำลังโหลดรายการไฟล์…
        </p>
      {:else if error}
        <p
          class="rounded-lg border border-amber-200 bg-amber-50 px-3 py-3 text-sm text-amber-800"
          role="alert"
        >
          {error}
        </p>
      {:else if docs.length === 0}
        <p class="rounded-lg bg-surface px-3 py-4 text-sm text-muted">
          ยังไม่มีไฟล์ในคลังความรู้ตัวอย่าง
        </p>
      {:else}
        <nav aria-label="รายการไฟล์แยกตามหมวด">
          <div class="space-y-4">
            {#each groups as group (group.category)}
              <div>
                <h3 class="px-1 text-xs font-semibold text-muted">{group.category}</h3>
                <ul class="mt-1.5 space-y-1">
                  {#each group.items as doc (doc.id)}
                    <li>
                      <button
                        type="button"
                        class="press flex w-full items-start gap-2 rounded-lg px-2 py-2 text-left transition-colors hover:bg-brand-50"
                        onclick={() => onopen(doc)}
                      >
                        <span class="mt-0.5 shrink-0 text-brand-600">
                          <Icon name="document" size={17} />
                        </span>
                        <span class="min-w-0">
                          <span class="block break-words text-sm font-medium text-navy-900">
                            {doc.title}
                          </span>
                          <span class="mt-0.5 block break-all text-xs text-muted">
                            {doc.filename}
                          </span>
                        </span>
                      </button>
                    </li>
                  {/each}
                </ul>
              </div>
            {/each}
          </div>
        </nav>
      {/if}
    </div>

    <div class="mt-4 border-t border-border pt-4">
      <Button variant="secondary" class="w-full" onclick={onupload}>
        <Icon name="upload" size={16} />
        เพิ่มเอกสารเข้าคลัง
      </Button>
      <p class="mt-2 text-xs text-muted">การเพิ่มไฟล์ต้องเชื่อมต่อระบบหลังบ้านก่อน</p>
    </div>
  </div>
</aside>
