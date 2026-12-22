export type RouteId = 'knowledge' | 'agents' | 'ads';

export const ROUTE_IDS: readonly RouteId[] = ['knowledge', 'agents', 'ads'];

export const ROUTE_PATHS = {
  knowledge: '/knowledge',
  agents: '/agents',
  ads: '/ads',
} as const satisfies Record<RouteId, string>;

export type RoutePath = (typeof ROUTE_PATHS)[RouteId];

// BASE_URL is '/' in dev and the sub-path (e.g. '/AI-Backoffice/') when built for GitHub Pages.
const BASE_PATH = import.meta.env.BASE_URL.replace(/\/+$/, '');

// Svelte 5 does not allow exporting a reassigned $state primitive from a module,
// so the reactive route lives on the exported `router` state object.
export const router = $state<{ currentRoute: RouteId }>({ currentRoute: 'knowledge' });

export function getCurrentRoute(): RouteId {
  return router.currentRoute;
}

export function hrefFor(id: RouteId): string {
  return `${BASE_PATH}${ROUTE_PATHS[id]}`;
}

export function navigate(id: RouteId): void {
  const path = hrefFor(id);
  router.currentRoute = id;
  if (typeof window === 'undefined') return;
  if (window.location.pathname !== path) {
    window.history.pushState({ route: id }, '', path);
  }
  window.scrollTo({ top: 0 });
}

function routeFromPath(pathname: string): RouteId | null {
  const stripped = BASE_PATH && pathname.startsWith(BASE_PATH) ? pathname.slice(BASE_PATH.length) || '/' : pathname;
  const normalized = stripped.length > 1 ? stripped.replace(/\/+$/, '') : stripped;
  for (const id of ROUTE_IDS) {
    if (ROUTE_PATHS[id] === normalized) return id;
  }
  return null;
}

function syncFromLocation(): void {
  if (typeof window === 'undefined') return;
  const matched = routeFromPath(window.location.pathname);
  if (matched) {
    router.currentRoute = matched;
    return;
  }
  router.currentRoute = 'knowledge';
  window.history.replaceState({ route: 'knowledge' }, '', hrefFor('knowledge'));
}

function handlePopState(): void {
  syncFromLocation();
  window.scrollTo({ top: 0 });
}

function initRouter(): void {
  if (typeof window === 'undefined') return;
  syncFromLocation();
  window.addEventListener('popstate', handlePopState);
}

initRouter();

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    if (typeof window !== 'undefined') {
      window.removeEventListener('popstate', handlePopState);
    }
  });
}
