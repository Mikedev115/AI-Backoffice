<script lang="ts">
  import type { Snippet } from 'svelte';
  import Icon from './Icon.svelte';
  import type { IconName } from './Icon.svelte';

  interface Props {
    title: string;
    description?: string;
    icon?: IconName;
    class?: string;
    children?: Snippet;
  }

  let { title, description = '', icon = 'info', class: className = '', children }: Props = $props();
</script>

<div
  class={[
    'flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-white px-6 py-10 text-center',
    className,
  ]
    .filter(Boolean)
    .join(' ')}
>
  <span class="grid h-11 w-11 place-items-center rounded-full bg-brand-50 text-brand-600">
    <Icon name={icon} size={22} />
  </span>
  <h2 class="mt-3 text-base font-semibold text-navy-900">{title}</h2>
  {#if description}
    <p class="mt-1 max-w-md text-sm text-muted">{description}</p>
  {/if}
  {#if children}
    <div class="mt-4">{@render children()}</div>
  {/if}
</div>
