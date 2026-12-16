'use client';

import { useEffect, useState } from 'react';
import { CARD_CAPTURE_SETTLED_EVENT } from '../client';
import type { FreeQuotaStatus } from '../types';

/**
 * Loads what the server says about the free tier and reloads it after every
 * capture request. Display only: the server enforces the quota by itself.
 */
export function useFreeQuotaStatus(): FreeQuotaStatus | null {
  const [status, setStatus] = useState<FreeQuotaStatus | null>(null);

  useEffect(() => {
    let controller = new AbortController();

    async function load() {
      controller.abort();
      controller = new AbortController();
      try {
        const response = await fetch('/api/ai/free-quota', {
          cache: 'no-store',
          signal: controller.signal
        });
        if (!response.ok) return;
        setStatus((await response.json()) as FreeQuotaStatus);
      } catch {
        // Offline or aborted: keep showing the last known status.
      }
    }

    const reload = () => void load();
    reload();
    window.addEventListener(CARD_CAPTURE_SETTLED_EVENT, reload);
    return () => {
      controller.abort();
      window.removeEventListener(CARD_CAPTURE_SETTLED_EVENT, reload);
    };
  }, []);

  return status;
}
