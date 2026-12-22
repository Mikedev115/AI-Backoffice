<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    title: string;
    description?: string;
    level?: 1 | 2 | 3;
    id?: string;
    class?: string;
    actions?: Snippet;
  }

  let {
    title,
    description = '',
    level = 2,
    id,
    class: className = '',
    actions,
  }: Props = $props();

  let headingClass = $derived(
    level === 1
      ? 'text-2xl font-semibold text-navy-900 sm:text-3xl'
      : level === 2
        ? 'text-lg font-semibold text-navy-900 sm:text-xl'
        : 'text-base font-semibold text-navy-900',
  );
</script>

<div class={['flex flex-wrap items-start justify-between gap-3', className].filter(Boolean).join(' ')}>
  <div class="min-w-0">
    <svelte:element this={`h${level}`} {id} class={headingClass}>
      {title}
    </svelte:element>
    {#if description}
      <p class="mt-1 max-w-2xl text-sm text-muted sm:text-base">{description}</p>
    {/if}
  </div>
  {#if actions}
    <div class="shrink-0">{@render actions()}</div>
  {/if}
</div>
