import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NOTICE_DURATION_MS, dismissNotice, notify, toasts } from './notice.svelte.ts';

function clearToasts(): void {
  for (const toast of [...toasts]) {
    dismissNotice(toast.id);
  }
}

describe('notice store', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    clearToasts();
  });

  afterEach(() => {
    clearToasts();
    vi.useRealTimers();
  });

  it('adds a toast and auto-dismisses it after five seconds', () => {
    notify('บันทึกข้อมูลตัวอย่างแล้ว');

    expect(toasts).toHaveLength(1);
    expect(toasts[0]?.message).toBe('บันทึกข้อมูลตัวอย่างแล้ว');

    vi.advanceTimersByTime(NOTICE_DURATION_MS - 1);
    expect(toasts).toHaveLength(1);

    vi.advanceTimersByTime(1);
    expect(toasts).toHaveLength(0);
  });

  it('dismisses a toast manually', () => {
    const id = notify('ข้อความทดสอบ', 'error');

    expect(toasts[0]?.tone).toBe('error');

    dismissNotice(id);
    expect(toasts).toHaveLength(0);

    vi.advanceTimersByTime(NOTICE_DURATION_MS);
    expect(toasts).toHaveLength(0);
  });
});
