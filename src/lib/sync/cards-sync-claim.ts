import type { CardsSyncStatusDetail } from './cards-auto-sync';

/**
 * Whether the UI may still say the cards are synced after a sync status: only a
 * successful push with nothing pending earns it, and an idle check keeps it.
 */
export function nextSyncedClaim(
  isSynced: boolean,
  { status, pendingCount }: CardsSyncStatusDetail
): boolean {
  if (pendingCount > 0) return false;
  if (status === 'synced') return true;
  return status === 'idle' && isSynced;
}
