<script lang="ts">
  import type { Snippet } from 'svelte';
  import Icon from './Icon.svelte';

  interface Props {
    open: boolean;
    title: string;
    onclose: () => void;
    children: Snippet;
    footer?: Snippet;
  }

  let { open, title, onclose: onClose, children, footer }: Props = $props();

  let dialogEl: HTMLDialogElement | undefined = $state();
  let previousFocus: HTMLElement | null = null;
  const uid = $props.id();
  const titleId = `modal-title-${uid}`;

  $effect(() => {
    const dialog = dialogEl;
    if (!dialog) return;

    if (open) {
      if (document.activeElement instanceof HTMLElement) {
        previousFocus = document.activeElement;
      }
      if (!dialog.open) {
        dialog.showModal();
      }
      return () => {
        if (dialog.open) {
          dialog.close();
        }
        if (previousFocus && document.contains(previousFocus)) {
          previousFocus.focus();
        }
        previousFocus = null;
      };
    }

    if (dialog.open) {
      dialog.close();
    }
  });

  function handleCancel(event: Event): void {
    event.preventDefault();
    onClose();
  }

  function handleBackdropClick(event: MouseEvent): void {
    if (event.target === dialogEl) {
      onClose();
    }
  }

  function handleNativeClose(): void {
    if (open) {
      onClose();
    }
  }
</script>

<dialog
  bind:this={dialogEl}
  aria-modal="true"
  aria-labelledby={titleId}
  oncancel={handleCancel}
  onclick={handleBackdropClick}
  onclose={handleNativeClose}
  class="m-auto w-[min(92vw,46rem)] max-w-none overflow-hidden rounded-2xl border border-border bg-white p-0 text-ink"
>
  <div class="flex max-h-[85vh] flex-col">
    <div class="flex items-start justify-between gap-4 border-b border-border px-5 py-4 sm:px-6">
      <h2 id={titleId} class="text-base font-semibold text-navy-900 sm:text-lg">{title}</h2>
      <button
        type="button"
        class="press -mr-1 rounded-md p-1 text-muted transition-colors hover:bg-surface hover:text-navy-900"
        aria-label="ปิดหน้าต่าง"
        onclick={onClose}
      >
        <Icon name="close" size={18} />
      </button>
    </div>
    <div class="overflow-y-auto px-5 py-4 text-sm sm:px-6">
      {@render children()}
    </div>
    {#if footer}
      <div class="flex flex-wrap justify-end gap-2 border-t border-border px-5 py-3 sm:px-6">
        {@render footer()}
      </div>
    {/if}
  </div>
</dialog>

<style>
  /* Native <dialog> open/close transition: discrete display/overlay keep the exit visible. */
  dialog {
    opacity: 0;
    transform: translateY(8px) scale(0.97);
    transition:
      opacity 220ms var(--ease-out-soft, cubic-bezier(0.23, 1, 0.32, 1)),
      transform 220ms var(--ease-out-soft, cubic-bezier(0.23, 1, 0.32, 1)),
      overlay 220ms allow-discrete,
      display 220ms allow-discrete;
  }

  dialog[open] {
    opacity: 1;
    transform: none;
  }

  @starting-style {
    dialog[open] {
      opacity: 0;
      transform: translateY(8px) scale(0.97);
    }
  }

  dialog::backdrop {
    background-color: rgb(15 33 55 / 0.5);
    opacity: 0;
    transition:
      opacity 220ms ease,
      overlay 220ms allow-discrete,
      display 220ms allow-discrete;
  }

  dialog[open]::backdrop {
    opacity: 1;
  }

  @starting-style {
    dialog[open]::backdrop {
      opacity: 0;
    }
  }
</style>
