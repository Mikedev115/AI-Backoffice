export type NoticeTone = 'info' | 'success' | 'error';

export interface NoticeItem {
  id: number;
  message: string;
  tone: NoticeTone;
}

export const NOTICE_DURATION_MS = 5000;

export const toasts = $state<NoticeItem[]>([]);

const timers = new Map<number, ReturnType<typeof setTimeout>>();
let nextId = 1;

export function dismissNotice(id: number): void {
  const timer = timers.get(id);
  if (timer !== undefined) {
    clearTimeout(timer);
    timers.delete(id);
  }
  const index = toasts.findIndex((toast) => toast.id === id);
  if (index !== -1) {
    toasts.splice(index, 1);
  }
}

export function notify(message: string, tone: NoticeTone = 'info'): number {
  const id = nextId;
  nextId += 1;
  toasts.push({ id, message, tone });
  const timer = setTimeout(() => dismissNotice(id), NOTICE_DURATION_MS);
  timers.set(id, timer);
  return id;
}
