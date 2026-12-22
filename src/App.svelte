<script lang="ts">
  import Badge from '$lib/components/Badge.svelte';
  import NoticeHost from '$lib/components/NoticeHost.svelte';
  import { COMPANY } from '$lib/data/company';
  import AdsPage from '$lib/features/ads/AdsPage.svelte';
  import AgentsPage from '$lib/features/agents/AgentsPage.svelte';
  import KnowledgePage from '$lib/features/knowledge/KnowledgePage.svelte';
  import {
    hrefFor,
    navigate,
    router,
    type RouteId,
  } from '$lib/router.svelte';

  const tabs: { id: RouteId; label: string }[] = [
    { id: 'knowledge', label: 'คลังความรู้' },
    { id: 'agents', label: 'ทีม Agent' },
    { id: 'ads', label: 'วิเคราะห์แอด' },
  ];

  function handleNavClick(event: MouseEvent, id: RouteId): void {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    event.preventDefault();
    navigate(id);
  }
</script>

<!-- Motion road: CSS transitions + keyframes; prefers-reduced-motion handled globally in app.css. -->

<div class="flex min-h-screen flex-col bg-surface">
  <header class="sticky top-0 z-30 border-b border-border bg-white">
    <div
      class="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3 sm:px-6 lg:px-8"
    >
      <a
        href={hrefFor('knowledge')}
        onclick={(event) => handleNavClick(event, 'knowledge')}
        class="press order-1 flex items-center gap-2.5 rounded-lg"
        aria-label="{COMPANY.name} — กลับหน้าคลังความรู้"
      >
        <span
          class="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-navy-900 text-sm font-semibold text-white"
          aria-hidden="true"
        >
          ภู
        </span>
        <span class="flex flex-col leading-tight">
          <span class="text-base font-semibold text-navy-900">{COMPANY.name}</span>
          <span class="text-xs text-muted">AI Backoffice</span>
        </span>
      </a>

      <nav aria-label="นำทางหลัก" class="order-3 w-full sm:order-2 sm:w-auto sm:flex-1">
        <ul class="flex items-center gap-1 overflow-x-auto">
          {#each tabs as tab (tab.id)}
            <li>
              <a
                href={hrefFor(tab.id)}
                onclick={(event) => handleNavClick(event, tab.id)}
                aria-current={router.currentRoute === tab.id ? 'page' : undefined}
                class="press inline-flex whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors {router.currentRoute ===
                tab.id
                  ? 'bg-brand-50 text-brand-600'
                  : 'text-muted hover:bg-surface hover:text-navy-900'}"
              >
                {tab.label}
              </a>
            </li>
          {/each}
        </ul>
      </nav>

      <div class="order-2 ml-auto shrink-0 sm:order-3">
        <Badge tone="brand">เดโม · ข้อมูลตัวอย่าง</Badge>
      </div>
    </div>
  </header>

  <main class="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
    {#key router.currentRoute}
      <div class="motion-rise">
        {#if router.currentRoute === 'knowledge'}
          <KnowledgePage />
        {:else if router.currentRoute === 'agents'}
          <AgentsPage />
        {:else}
          <AdsPage />
        {/if}
      </div>
    {/key}
  </main>

  <footer class="border-t border-border bg-white">
    <div
      class="mx-auto max-w-6xl px-4 py-4 text-center text-xs text-muted sm:px-6 sm:text-sm lg:px-8"
    >
      เดโมนี้ไม่เชื่อมต่อระบบจริง — ข้อมูลทั้งหมดเป็นตัวอย่าง
    </div>
  </footer>

  <NoticeHost />
</div>
