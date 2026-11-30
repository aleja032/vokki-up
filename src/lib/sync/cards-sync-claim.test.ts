import { describe, expect, it } from 'vitest';
import type { CardsSyncStatusDetail } from './cards-auto-sync';
import { nextSyncedClaim } from './cards-sync-claim';

function detail(
  status: CardsSyncStatusDetail['status'],
  pendingCount = 0
): CardsSyncStatusDetail {
  return { status, pendingCount, attemptedCount: 0, acceptedCount: 0 };
}

describe('nextSyncedClaim', () => {
  it('is earned only by a successful sync with nothing pending', () => {
    expect(nextSyncedClaim(false, detail('synced'))).toBe(true);
    expect(nextSyncedClaim(false, detail('synced', 1))).toBe(false);
    expect(nextSyncedClaim(false, detail('idle'))).toBe(false);
  });

  it('survives an idle check and is lost on anything else', () => {
    expect(nextSyncedClaim(true, detail('idle'))).toBe(true);
    expect(nextSyncedClaim(true, detail('syncing', 1))).toBe(false);
    expect(nextSyncedClaim(true, detail('error'))).toBe(false);
  });
});
