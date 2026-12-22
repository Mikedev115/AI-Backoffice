<script lang="ts">
  import type { CampaignRow } from '$lib/contracts/ads';
  import { formatBaht, formatInt, formatPercent, formatRoas } from '$lib/format/th';

  interface Props {
    campaigns: CampaignRow[];
  }

  let { campaigns }: Props = $props();
</script>

<div class="min-w-0">
  <h2 class="text-base font-semibold text-navy-900 sm:text-lg">สรุปตามแคมเปญ</h2>
  <p class="mt-1 text-xs text-muted sm:text-sm">เทียบผลลัพธ์ของแต่ละแคมเปญในช่วงที่กรองอยู่</p>

  {#if campaigns.length === 0}
    <p class="mt-4 text-sm text-muted">ไม่มีข้อมูลแคมเปญในช่วงที่เลือก</p>
  {:else}
    <div class="mt-4 overflow-x-auto rounded-lg border border-border">
      <table
        class="w-full min-w-[680px] border-collapse text-sm"
        aria-label="สรุปตัวชี้วัดแยกตามแคมเปญ"
      >
        <thead class="bg-surface text-xs text-muted">
          <tr>
            <th scope="col" class="whitespace-nowrap px-4 py-2.5 text-left font-medium">แคมเปญ</th>
            <th scope="col" class="whitespace-nowrap px-4 py-2.5 text-right font-medium">ใช้จ่าย</th>
            <th scope="col" class="whitespace-nowrap px-4 py-2.5 text-right font-medium">การแสดงผล</th>
            <th scope="col" class="whitespace-nowrap px-4 py-2.5 text-right font-medium">คลิก</th>
            <th scope="col" class="whitespace-nowrap px-4 py-2.5 text-right font-medium">CTR</th>
            <th scope="col" class="whitespace-nowrap px-4 py-2.5 text-right font-medium">ผลลัพธ์</th>
            <th scope="col" class="whitespace-nowrap px-4 py-2.5 text-right font-medium">ต้นทุน/ผลลัพธ์</th>
            <th scope="col" class="whitespace-nowrap px-4 py-2.5 text-right font-medium">ROAS</th>
          </tr>
        </thead>
        <tbody>
          {#each campaigns as campaign (campaign.campaignName)}
            <tr class="border-t border-border">
              <th scope="row" class="whitespace-nowrap px-4 py-3 text-left font-medium text-navy-900">
                {campaign.campaignName}
              </th>
              <td class="whitespace-nowrap px-4 py-3 text-right tabular-nums text-ink">
                {formatBaht(campaign.spend)}
              </td>
              <td class="whitespace-nowrap px-4 py-3 text-right tabular-nums text-ink">
                {formatInt(campaign.impressions)}
              </td>
              <td class="whitespace-nowrap px-4 py-3 text-right tabular-nums text-ink">
                {formatInt(campaign.clicks)}
              </td>
              <td class="whitespace-nowrap px-4 py-3 text-right tabular-nums text-ink">
                {formatPercent(campaign.ctr)}
              </td>
              <td class="whitespace-nowrap px-4 py-3 text-right tabular-nums text-ink">
                {formatInt(campaign.results)}
              </td>
              <td class="whitespace-nowrap px-4 py-3 text-right tabular-nums text-ink">
                {formatBaht(campaign.costPerResult, 2)}
              </td>
              <td class="whitespace-nowrap px-4 py-3 text-right tabular-nums font-medium text-navy-900">
                {formatRoas(campaign.roas)}
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  {/if}
</div>
