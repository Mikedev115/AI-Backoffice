<script lang="ts">
  import Icon from '$lib/components/Icon.svelte';

  interface Props {
    campaigns: string[];
    value: string;
    onchange: (value: string) => void;
  }

  let { campaigns, value, onchange }: Props = $props();

  const uid = $props.id();
  const selectId = `campaign-filter-${uid}`;
</script>

<div class="flex min-w-0 flex-wrap items-center gap-2">
  <label for={selectId} class="inline-flex items-center gap-1.5 text-sm font-medium text-navy-800">
    <span class="text-brand-600"><Icon name="filter" size={16} /></span>
    แคมเปญ
  </label>
  <select
    id={selectId}
    {value}
    onchange={(event) => onchange(event.currentTarget.value)}
    class="min-w-0 max-w-full rounded-lg border border-border bg-white px-3 py-2 text-sm text-navy-900 transition-colors hover:border-brand-500"
  >
    <option value="all">ทั้งหมด</option>
    {#each campaigns as campaign (campaign)}
      <option value={campaign}>{campaign}</option>
    {/each}
  </select>
</div>
