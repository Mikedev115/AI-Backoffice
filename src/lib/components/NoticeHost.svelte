<script lang="ts">
  import { flip } from 'svelte/animate';
  import { prefersReducedMotion } from 'svelte/motion';
  import { fly } from 'svelte/transition';
  import { dismissNotice, toasts } from './notice.svelte';
  import Icon from './Icon.svelte';

  function duration(ms: number): number {
    return prefersReducedMotion.current ? 0 : ms;
  }
</script>

<div
  class="pointer-events-none fixed inset-x-3 bottom-4 z-50 flex flex-col items-center gap-2 sm:inset-x-auto sm:right-6 sm:items-end"
  role="status"
  aria-live="polite"
>
  {#each toasts as toast (toast.id)}
    <div
      class="press pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border border-border bg-white px-4 py-3 text-sm text-ink shadow-md"
      in:fly={{ y: 14, opacity: 0, duration: duration(240) }}
      out:fly={{ y: 8, opacity: 0, duration: duration(160) }}
      animate:flip={{ duration: duration(160) }}
    >
      <span
        class="mt-0.5 shrink-0 {toast.tone === 'error'
          ? 'text-red-600'
          : toast.tone === 'success'
            ? 'text-emerald-700'
            : 'text-brand-600'}"
      >
        <Icon name={toast.tone === 'error' ? 'alert' : 'info'} size={18} />
      </span>
      <p class="min-w-0 flex-1 break-words">{toast.message}</p>
      <button
        type="button"
        class="press -mr-1 shrink-0 rounded-md p-1 text-muted transition-colors hover:bg-surface hover:text-navy-900"
        aria-label="ปิดการแจ้งเตือน"
        onclick={() => dismissNotice(toast.id)}
      >
        <Icon name="close" size={16} />
      </button>
    </div>
  {/each}
</div>
