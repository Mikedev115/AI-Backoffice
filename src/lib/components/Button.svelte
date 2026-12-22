<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { HTMLButtonAttributes } from 'svelte/elements';

  type Variant = 'primary' | 'secondary' | 'ghost';

  interface Props extends HTMLButtonAttributes {
    variant?: Variant;
    type?: 'button' | 'submit' | 'reset';
    disabled?: boolean;
    class?: string;
    children: Snippet;
  }

  let {
    variant = 'primary',
    type = 'button',
    disabled = false,
    class: className = '',
    children,
    ...rest
  }: Props = $props();

  const base =
    'press inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-50';

  const variants: Record<Variant, string> = {
    primary: 'bg-brand-600 text-white hover:bg-navy-800 active:bg-navy-900',
    secondary: 'border border-border bg-white text-navy-800 hover:border-brand-500 hover:bg-brand-50',
    ghost: 'bg-transparent text-navy-700 hover:bg-brand-50',
  };

  let classes = $derived([base, variants[variant], className].filter(Boolean).join(' '));
</script>

<button {type} {disabled} {...rest} class={classes}>
  {@render children()}
</button>
