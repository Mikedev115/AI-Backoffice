<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { HTMLAttributes } from 'svelte/elements';

  interface Props extends HTMLAttributes<HTMLDivElement> {
    class?: string;
    children: Snippet;
  }

  let { class: className = '', children, ...rest }: Props = $props();
</script>

<div {...rest} class={['rounded-xl border border-border bg-white p-5 sm:p-6', className].filter(Boolean).join(' ')}>
  {@render children()}
</div>
