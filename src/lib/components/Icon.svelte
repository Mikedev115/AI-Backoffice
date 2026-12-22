<script module lang="ts">
  export const ICON_PATHS = {
    document: [
      'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6Z',
      'M14 2v6h6',
      'M8 13h8',
      'M8 17h8',
    ],
    file: [
      'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6Z',
      'M14 2v6h6',
    ],
    search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14Z', 'M20 20l-3.2-3.2'],
    send: ['M21 3 10.5 13.5', 'M21 3l-6.5 18-4-8.5L2 8.5 21 3Z'],
    upload: ['M12 15V3', 'M7 8l5-5 5 5', 'M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4'],
    download: ['M12 3v12', 'M7 10l5 5 5-5', 'M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4'],
    chat: ['M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.4A8 8 0 1 1 21 12Z'],
    clock: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z', 'M12 7v5l3 2'],
    refresh: [
      'M20 11a8 8 0 0 0-14.5-3.5L4 9',
      'M4 4v5h5',
      'M4 13a8 8 0 0 0 14.5 3.5L20 15',
      'M20 20v-5h-5',
    ],
    image: [
      'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z',
      'M8.5 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z',
      'M21 15l-5-5L5 21',
    ],
    video: [
      'M4 6h10a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Z',
      'M16 10l6-3v10l-6-3',
    ],
    chart: ['M3 3v18h18', 'M8 17v-5', 'M13 17V8', 'M18 17v-8'],
    users: [
      'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2',
      'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z',
      'M22 21v-2a4 4 0 0 0-3-3.9',
      'M16 3.1a4 4 0 0 1 0 7.8',
    ],
    check: ['M5 12l5 5 9-10'],
    'check-circle': ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z', 'M8 12.5l2.7 2.7L16 9.5'],
    alert: ['M12 3 2.5 20h19L12 3Z', 'M12 9v5', 'M12 17h.01'],
    info: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z', 'M12 11v6', 'M12 8h.01'],
    close: ['M6 6l12 12', 'M18 6 6 18'],
    'chevron-right': ['M9 6l6 6-6 6'],
    'arrow-right': ['M5 12h14', 'M13 6l6 6-6 6'],
    play: ['M6 4l14 8-14 8V4Z'],
    filter: ['M3 5h18', 'M6 12h12', 'M10 19h4'],
    table: ['M4 4h16v16H4Z', 'M4 10h16', 'M10 4v16'],
  } as const satisfies Record<string, readonly string[]>;

  export type IconName = keyof typeof ICON_PATHS;
</script>

<script lang="ts">
  interface Props {
    name: IconName;
    size?: number;
    strokeWidth?: number;
    label?: string;
    class?: string;
  }

  let { name, size = 20, strokeWidth = 1.75, label, class: className = '' }: Props = $props();
</script>

<svg
  xmlns="http://www.w3.org/2000/svg"
  width={size}
  height={size}
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width={strokeWidth}
  stroke-linecap="round"
  stroke-linejoin="round"
  class={['shrink-0', className].filter(Boolean).join(' ')}
  role={label ? 'img' : undefined}
  aria-label={label}
  aria-hidden={label ? undefined : 'true'}
>
  {#if label}
    <title>{label}</title>
  {/if}
  {#each ICON_PATHS[name] as d}
    <path d={d} />
  {/each}
</svg>
