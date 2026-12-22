<script lang="ts">
  import type { StoryboardScene } from '$lib/contracts/agents';
  import SectionHeading from '$lib/components/SectionHeading.svelte';

  interface Props {
    scenes: StoryboardScene[];
    voiceScript: string;
  }

  let { scenes, voiceScript }: Props = $props();
</script>

<section aria-labelledby="storyboard-heading" class="motion-rise min-w-0">
  <SectionHeading
    id="storyboard-heading"
    level={2}
    title="สตอรีบอร์ดคลิป 15 วินาที"
    description="3 ฉาก พร้อมเวลา ภาพที่เห็น และเสียงพากย์ของแต่ละช่วง"
  />

  <p class="mt-4 text-xs text-muted sm:hidden">
    ปัดตารางไปทางซ้ายเพื่อดูคอลัมน์ “เสียงพากย์”
  </p>

  <div class="mt-2 overflow-hidden rounded-xl border border-border bg-white sm:mt-4">
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <div
      class="overflow-x-auto"
      tabindex="0"
      role="region"
      aria-label="ตารางสตอรี่บอร์ด"
    >
      <table class="w-full min-w-[560px] border-collapse text-left text-sm">
        <thead class="bg-surface">
          <tr>
            <th scope="col" class="whitespace-nowrap px-4 py-3 text-xs font-semibold text-muted">
              เวลา
            </th>
            <th scope="col" class="px-4 py-3 text-xs font-semibold text-muted">ภาพที่เห็น</th>
            <th scope="col" class="px-4 py-3 text-xs font-semibold text-muted">เสียงพากย์</th>
          </tr>
        </thead>
        <tbody>
          {#each scenes as scene (scene.index)}
            <tr class="border-t border-border align-top">
              <th scope="row" class="whitespace-nowrap px-4 py-3 align-top">
                <span class="block text-xs font-normal text-muted">ฉาก {scene.index}</span>
                <span class="mt-0.5 block font-semibold text-navy-900">{scene.time}</span>
              </th>
              <td class="px-4 py-3 align-top leading-relaxed text-ink">{scene.visual}</td>
              <td class="px-4 py-3 align-top leading-relaxed text-ink">{scene.voice}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  </div>

  <div class="mt-5 rounded-xl border border-border bg-white p-5 sm:p-6">
    <h3 class="text-base font-semibold text-navy-900">บทพากย์ไทยครบ</h3>
    <p class="mt-2 text-sm leading-relaxed text-ink">{voiceScript}</p>
  </div>
</section>
