<script lang="ts">
  import { tick } from 'svelte';
  import Button from '$lib/components/Button.svelte';
  import Icon from '$lib/components/Icon.svelte';
  import type { KnowledgeReply } from '$lib/contracts/knowledge';
  import { services } from '$lib/services';

  interface Props {
    onopen: (docId: string, heading: string) => void;
    ondownload: (docId: string) => void;
  }

  let { onopen, ondownload }: Props = $props();

  type ChatMessage =
    | { id: number; role: 'user'; text: string }
    | { id: number; role: 'assistant'; status: 'pending' }
    | { id: number; role: 'assistant'; status: 'reply'; reply: KnowledgeReply }
    | { id: number; role: 'assistant'; status: 'error'; message: string };

  const SUGGESTIONS = [
    'ลาพักร้อนได้กี่วัน',
    'เบิกค่าเดินทางยังไง',
    'ขอไฟล์นโยบายการลางาน',
    'ขั้นตอนรับเรื่องร้องเรียนทำยังไง',
  ] as const;

  let messages = $state<ChatMessage[]>([]);
  let input = $state('');
  let loading = $state(false);
  let nextId = 1;
  let messagesEl: HTMLDivElement | undefined = $state();
  let inputEl: HTMLInputElement | undefined = $state();

  const canSend = $derived(input.trim().length > 0 && !loading);
  const hasConversation = $derived(messages.length > 0);

  async function scrollToBottom(): Promise<void> {
    await tick();
    if (messagesEl) {
      messagesEl.scrollTop = messagesEl.scrollHeight;
    }
  }

  async function send(text: string): Promise<void> {
    const question = text.trim();
    if (!question || loading) return;

    messages.push({ id: nextId, role: 'user', text: question });
    nextId += 1;
    const pendingId = nextId;
    nextId += 1;
    messages.push({ id: pendingId, role: 'assistant', status: 'pending' });
    input = '';
    loading = true;
    void scrollToBottom();

    let replacement: ChatMessage;
    try {
      const result = await services.knowledge.ask(question);
      replacement = result.ok
        ? { id: pendingId, role: 'assistant', status: 'reply', reply: result.value }
        : { id: pendingId, role: 'assistant', status: 'error', message: result.error.message };
    } catch {
      replacement = {
        id: pendingId,
        role: 'assistant',
        status: 'error',
        message: 'เกิดข้อผิดพลาดในการค้นหา กรุณาลองใหม่อีกครั้ง',
      };
    }

    const index = messages.findIndex((message) => message.id === pendingId);
    if (index === -1) return;

    messages[index] = replacement;
    loading = false;
    void scrollToBottom();
  }

  function handleSubmit(event: SubmitEvent): void {
    event.preventDefault();
    void send(input);
  }

  function clearChat(): void {
    messages = [];
    input = '';
    loading = false;
    inputEl?.focus();
  }
</script>

<div class="min-w-0 rounded-xl border border-border bg-white">
  <div class="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3 sm:px-5">
    <div class="flex min-w-0 items-center gap-2">
      <span class="text-brand-600"><Icon name="chat" size={18} /></span>
      <h2 class="text-base font-semibold text-navy-900">ถาม–ตอบจากคลังความรู้</h2>
    </div>
    <Button
      variant="ghost"
      class="px-3 py-1.5"
      onclick={clearChat}
      disabled={!hasConversation && !loading}
    >
      <Icon name="refresh" size={16} />
      ล้างแชท
    </Button>
  </div>

  <div
    bind:this={messagesEl}
    class="flex max-h-[32rem] min-h-[24rem] flex-col gap-3 overflow-y-auto px-4 py-4 sm:px-5"
    role="log"
    aria-live="polite"
    aria-label="บทสนทนากับคลังความรู้"
    aria-busy={loading}
  >
    {#if messages.length === 0}
      <div class="flex flex-1 flex-col justify-center py-2">
        <div class="mx-auto max-w-xl text-center">
          <span class="mx-auto grid h-11 w-11 place-items-center rounded-full bg-brand-50 text-brand-600">
            <Icon name="search" size={22} />
          </span>
          <h3 class="mt-3 text-base font-semibold text-navy-900">
            ถามอะไรเกี่ยวกับเอกสารบริษัทได้บ้าง
          </h3>
          <p class="mt-1.5 text-sm text-muted">
            พิมพ์คำถามเรื่องนโยบายการลางาน ค่าใช้จ่าย ข้อมูลสินค้า หรือขั้นตอนบริการลูกค้า
            ระบบจะค้นจากเนื้อหาไฟล์ตัวอย่างและแสดงแหล่งที่มาทุกครั้ง หรือพิมพ์ “ขอไฟล์…”
            เพื่อขอรายการไฟล์
          </p>
        </div>
        <div class="mx-auto mt-4 grid w-full max-w-xl grid-cols-1 gap-2 sm:grid-cols-2">
          {#each SUGGESTIONS as suggestion (suggestion)}
            <button
              type="button"
              class="press rounded-lg border border-border bg-surface px-3 py-2 text-left text-sm text-navy-800 transition-colors hover:border-brand-500 hover:bg-brand-50 disabled:cursor-not-allowed disabled:opacity-50"
              disabled={loading}
              onclick={() => void send(suggestion)}
            >
              {suggestion}
            </button>
          {/each}
        </div>
      </div>
    {:else}
      {#each messages as message (message.id)}
        {#if message.role === 'user'}
          <article class="motion-rise flex justify-end" aria-label="คำถามของคุณ">
            <p
              class="max-w-[85%] whitespace-pre-line break-words rounded-2xl rounded-br-md bg-navy-800 px-4 py-2.5 text-sm text-white"
            >
              {message.text}
            </p>
          </article>
        {:else}
          <article class="motion-rise flex justify-start" aria-label="คำตอบจากคลังความรู้">
            <div
              class="w-full max-w-[92%] rounded-2xl rounded-bl-md border border-border bg-surface px-4 py-3 text-sm text-ink"
            >
              {#if message.status === 'pending'}
                <p class="flex items-center gap-2 text-muted" role="status">
                  <span
                    class="inline-block h-4 w-4 animate-spin rounded-full border-2 border-brand-500 border-t-transparent"
                    aria-hidden="true"
                  ></span>
                  กำลังค้นหาในเอกสารตัวอย่าง…
                </p>
              {:else if message.status === 'error'}
                <p class="break-words text-red-700" role="alert">{message.message}</p>
              {:else if message.reply.kind === 'answer'}
                <p class="whitespace-pre-line break-words leading-relaxed">{message.reply.text}</p>
                {#if message.reply.sources.length > 0}
                  <div class="mt-3">
                    <p class="text-xs font-semibold text-muted">แหล่งที่มา</p>
                    <ul class="mt-1.5 flex flex-col gap-1.5">
                      {#each message.reply.sources as source (`${source.docId}::${source.heading}`)}
                        <li>
                          <button
                            type="button"
                            class="press flex w-full items-start gap-2 rounded-lg border border-border bg-white px-3 py-2 text-left transition-colors hover:border-brand-500 hover:bg-brand-50"
                            onclick={() => onopen(source.docId, source.heading)}
                          >
                            <span class="mt-0.5 shrink-0 text-brand-600">
                              <Icon name="document" size={16} />
                            </span>
                            <span class="min-w-0">
                              <span class="block break-words text-sm font-medium text-navy-900">
                                {source.filename}
                              </span>
                              <span class="mt-0.5 block break-words text-xs text-muted">
                                {source.heading ? `หัวข้อ: ${source.heading}` : 'เอกสารทั้งฉบับ'}
                              </span>
                            </span>
                          </button>
                        </li>
                      {/each}
                    </ul>
                  </div>
                {/if}
              {:else if message.reply.kind === 'files'}
                <p class="break-words leading-relaxed">{message.reply.message}</p>
                {#if message.reply.files.length > 0}
                  <ul class="mt-3 flex flex-col gap-2">
                    {#each message.reply.files as file (file.docId)}
                      <li class="rounded-lg border border-border bg-white px-3 py-2">
                        <p class="break-words text-sm font-medium text-navy-900">{file.docTitle}</p>
                        <p class="mt-0.5 break-all text-xs text-muted">{file.filename}</p>
                        <div class="mt-2 flex flex-wrap gap-2">
                          <Button
                            variant="secondary"
                            class="px-3 py-1.5 text-xs"
                            aria-label={`เปิดดู ${file.filename}`}
                            onclick={() => onopen(file.docId, '')}
                          >
                            <Icon name="document" size={14} />
                            เปิดดู
                          </Button>
                          <Button
                            variant="ghost"
                            class="px-3 py-1.5 text-xs"
                            aria-label={`ดาวน์โหลด ${file.filename}`}
                            onclick={() => ondownload(file.docId)}
                          >
                            <Icon name="download" size={14} />
                            ดาวน์โหลด
                          </Button>
                        </div>
                      </li>
                    {/each}
                  </ul>
                {/if}
              {:else}
                <p class="break-words leading-relaxed">{message.reply.text}</p>
              {/if}
            </div>
          </article>
        {/if}
      {/each}
    {/if}
  </div>

  <form class="border-t border-border px-4 py-3 sm:px-5" onsubmit={handleSubmit}>
    <label for="knowledge-question" class="block text-sm font-medium text-navy-900">
      พิมพ์คำถาม
    </label>
    <div class="mt-2 flex items-center gap-2">
      <input
        bind:this={inputEl}
        id="knowledge-question"
        name="question"
        type="text"
        bind:value={input}
        placeholder="เช่น ลาพักร้อนได้กี่วัน"
        autocomplete="off"
        class="min-w-0 flex-1 rounded-lg border border-border bg-white px-3 py-2 text-sm text-ink placeholder:text-muted focus:border-brand-500"
      />
      <Button type="submit" disabled={!canSend} class="shrink-0">
        <Icon name="send" size={16} />
        ส่ง
      </Button>
    </div>
    <p class="mt-2 text-xs text-muted">
      กด Enter เพื่อส่ง หรือพิมพ์ “ขอไฟล์…” เพื่อค้นหาไฟล์
    </p>
  </form>
</div>
