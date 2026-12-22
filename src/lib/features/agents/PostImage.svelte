<script lang="ts">
  import type { PostImageSpec } from '$lib/contracts/agents';
  import Badge from '$lib/components/Badge.svelte';
  import SectionHeading from '$lib/components/SectionHeading.svelte';

  interface Props {
    spec: PostImageSpec;
  }

  let { spec }: Props = $props();
</script>

<section aria-labelledby="post-image-heading" class="motion-pop min-w-0">
  <SectionHeading
    id="post-image-heading"
    level={2}
    title="ภาพโพสต์"
    description="ภาพโพสต์ 1 แบบ วาดด้วย HTML/CSS/SVG ในการ์ดสี่เหลี่ยม"
  />

  <div class="mt-4">
    <Badge tone="brand">ตัวอย่างภาพสำหรับโพสต์</Badge>

    <figure class="mt-3 w-full max-w-[420px]">
      <div
        class="relative flex aspect-square w-full flex-col overflow-hidden rounded-2xl border border-navy-800 bg-navy-900 p-5 text-white sm:p-6"
      >
        <svg
          class="pointer-events-none absolute -right-10 -top-10 h-48 w-48 text-brand-500 opacity-25"
          viewBox="0 0 200 200"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="100" cy="100" r="92" stroke="currentColor" stroke-width="10" />
          <circle cx="100" cy="100" r="60" fill="currentColor" />
        </svg>
        <svg
          class="pointer-events-none absolute -bottom-12 -left-8 h-44 w-44 text-brand-500 opacity-20"
          viewBox="0 0 200 200"
          fill="none"
          aria-hidden="true"
        >
          <path d="M30 170C60 110 110 60 178 34C166 110 120 160 30 170Z" fill="currentColor" />
        </svg>

        <div class="relative flex h-full min-h-0 flex-col justify-between gap-3">
          <div>
            <span
              class="inline-block rounded-full bg-white px-3 py-1 text-xs font-semibold text-navy-900"
            >
              {spec.badge}
            </span>
            <p class="mt-3 text-2xl font-bold leading-snug sm:text-[1.75rem] sm:leading-tight">
              {spec.headline}
            </p>
            <p class="mt-2 text-sm leading-snug text-brand-100">{spec.subline}</p>
          </div>

          <ul class="space-y-1.5">
            {#each spec.points as point (point)}
              <li class="flex items-start gap-2 text-sm leading-snug">
                <svg
                  class="mt-0.5 h-4 w-4 shrink-0 text-brand-100"
                  viewBox="0 0 20 20"
                  fill="none"
                  aria-hidden="true"
                >
                  <circle cx="10" cy="10" r="9" stroke="currentColor" stroke-width="1.6" />
                  <path
                    d="M6.2 10.2 8.8 12.8 13.8 7.4"
                    stroke="currentColor"
                    stroke-width="1.8"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
                <span class="min-w-0">{point}</span>
              </li>
            {/each}
          </ul>

          <p class="border-t border-white/20 pt-3 text-xs leading-snug text-brand-100">
            {spec.footer}
          </p>
        </div>
      </div>
      <figcaption class="mt-2 text-xs text-muted">
        ภาพตัวอย่างสำหรับเดโม วาดด้วย HTML/CSS/SVG ไม่ใช่ภาพจริง
      </figcaption>
    </figure>
  </div>
</section>
