<script lang="ts">
  import type { ContentIdea } from '$lib/contracts/agents';
  import Card from '$lib/components/Card.svelte';
  import SectionHeading from '$lib/components/SectionHeading.svelte';

  interface Props {
    ideas: ContentIdea[];
  }

  let { ideas }: Props = $props();
</script>

<section aria-labelledby="ideas-heading" class="min-w-0">
  <SectionHeading
    id="ideas-heading"
    level={2}
    title="ไอเดียคอนเทนต์"
    description="3 แบบ พร้อมแคปชันภาษาไทย แฮชแท็ก และกลุ่มเป้าหมาย"
  />
  <div class="stagger mt-4 grid gap-4 md:grid-cols-3">
    {#each ideas as idea, index (idea.title)}
      <Card class="flex min-w-0 flex-col">
        <span class="text-xs font-medium text-brand-600">แบบที่ {index + 1}</span>
        <h3 class="mt-1 text-base font-semibold text-navy-900">{idea.title}</h3>

        <div class="mt-4">
          <p class="text-xs font-semibold text-muted">แคปชัน</p>
          <p class="mt-1 whitespace-pre-line text-sm leading-relaxed text-ink">
            {idea.caption}
          </p>
        </div>

        <div class="mt-4">
          <p class="text-xs font-semibold text-muted">แฮชแท็ก</p>
          <ul class="mt-1.5 flex flex-wrap gap-1.5">
            {#each idea.hashtags as tag (tag)}
              <li
                class="rounded-full border border-brand-100 bg-brand-50 px-2.5 py-0.5 text-xs font-medium text-brand-600"
              >
                {tag}
              </li>
            {/each}
          </ul>
        </div>

        <div class="mt-4 border-t border-border pt-3">
          <p class="text-xs font-semibold text-muted">กลุ่มเป้าหมาย</p>
          <p class="mt-1 text-sm text-ink">{idea.audience}</p>
        </div>
      </Card>
    {/each}
  </div>
</section>
