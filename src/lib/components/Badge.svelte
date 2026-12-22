<script lang="ts">
  import type { Snippet } from 'svelte';

  type Tone = 'neutral' | 'brand' | 'positive' | 'warning';

  interface Props {
    tone?: Tone;
    class?: string;
    children: Snippet;
  }

  let { tone = 'neutral', class: className = '', children }: Props = $props();

  const tones: Record<Tone, string> = {
    neutral: 'border-border bg-surface text-muted',
    brand: 'border-brand-100 bg-brand-50 text-brand-600',
    positive: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    warning: 'border-amber-200 bg-amber-50 text-amber-800',
  };
</script>

<span
  class={[
    'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-medium',
    tones[tone],
    className,
  ]
    .filter(Boolean)
    .join(' ')}
>
  {@render children()}
</span>
