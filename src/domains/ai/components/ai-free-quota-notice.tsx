'use client';

import Link from 'next/link';
import { getTransientAiApiKey } from '@/lib/ai/transient-api-key';
import { selectFreeQuotaNotice } from '../free-quota-notice';
import { useFreeQuotaStatus } from '../hooks/use-free-quota-status';
import { aiMessages } from '../messages';
import './ai-free-quota-notice.css';

const messages = aiMessages.freeQuota;

/** Words left on the free AI today, or the invitation to add an own key. */
export function AiFreeQuotaNotice() {
  const status = useFreeQuotaStatus();
  const notice = selectFreeQuotaNotice(status, Boolean(getTransientAiApiKey()));
  if (!notice) return null;

  return (
    <p className="ai-free-quota" data-kind={notice.kind} role="status">
      {notice.kind === 'remaining' ? (
        messages.remaining(notice.remaining, notice.limit)
      ) : (
        <>
          <span>{messages.exhausted}</span>
          <Link href="/settings">{messages.addKeyLink}</Link>
        </>
      )}
    </p>
  );
}
