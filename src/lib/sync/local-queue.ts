import type { CreateSyncOperation, SyncOperation } from './types';
import { isCardsEntityType, isSyncOperation, isSyncQueue } from './types';
import {
  readBrowserValue,
  STORAGE_PREFIX,
  writeBrowserValue
} from '../storage/browser-storage';

const STORAGE_KEY = 'sync/queue';
/** The raw localStorage key, as `storage` events from other tabs report it. */
export const SYNC_QUEUE_STORAGE_KEY = `${STORAGE_PREFIX}:${STORAGE_KEY}`;
export const SYNC_QUEUE_UPDATED_EVENT = 'vokki-up:sync-queue-updated';

export function readLocalSyncQueue(): SyncOperation[] {
  return parseSyncQueue(readBrowserValue(STORAGE_KEY));
}

/** Keeps every valid operation: one corrupt entry must not drop the others. */
export function parseSyncQueue(value: unknown): SyncOperation[] {
  return Array.isArray(value) ? value.filter(isSyncOperation) : [];
}

/**
 * Whether a raw queue change brought an operation that was not there before.
 * Attempt metadata and removals do not count, so a tab recording a failed push
 * cannot make another tab retry it.
 */
export function addsQueueOperation(
  previousRaw: string | null,
  nextRaw: string | null
): boolean {
  const knownIds = new Set(parseRawQueue(previousRaw).map(({ id }) => id));
  return parseRawQueue(nextRaw).some(({ id }) => !knownIds.has(id));
}

function parseRawQueue(raw: string | null): SyncOperation[] {
  if (raw === null) return [];
  try {
    const envelope: unknown = JSON.parse(raw);
    return typeof envelope === 'object' &&
      envelope !== null &&
      'value' in envelope
      ? parseSyncQueue(envelope.value)
      : [];
  } catch {
    return [];
  }
}

export function writeLocalSyncQueue(
  queue: SyncOperation[],
  notify = true
): void {
  if (!isSyncQueue(queue)) return;
  writeBrowserValue(STORAGE_KEY, queue);
  if (notify && typeof window !== 'undefined') {
    window.dispatchEvent(new Event(SYNC_QUEUE_UPDATED_EVENT));
  }
}

export function enqueueLocalSyncOperation(input: CreateSyncOperation): string {
  const operation: SyncOperation = {
    ...input,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    attempts: 0,
    status: 'pending'
  };
  if (!isSyncOperation(operation)) {
    throw new Error('Sync operation is invalid or contains credential fields.');
  }

  const queue = readLocalSyncQueue();
  writeLocalSyncQueue(coalesceSyncOperation(queue, operation));
  if (
    isCardsEntityType(operation.entityType) &&
    typeof window !== 'undefined'
  ) {
    void import('./cards-auto-sync').then(({ installCardsSyncAutoDrain }) => {
      installCardsSyncAutoDrain();
    });
  }
  return operation.id;
}

export function coalesceSyncOperation(
  queue: SyncOperation[],
  operation: SyncOperation
): SyncOperation[] {
  if (operation.entityType === 'card-review') return [...queue, operation];
  return [
    ...queue.filter(
      queued =>
        queued.entityType !== operation.entityType ||
        queued.entityId !== operation.entityId
    ),
    operation
  ];
}

export function removeCardReviewOperations(
  queue: SyncOperation[],
  cardIds: readonly string[]
): SyncOperation[] {
  const removedCardIds = new Set(cardIds);
  return queue.filter(operation => {
    const cardId = operation.payload?.cardId;
    return !(
      operation.entityType === 'card-review' &&
      typeof cardId === 'string' &&
      removedCardIds.has(cardId)
    );
  });
}

/** Drops the review events of deleted cards that were never uploaded. */
export function discardQueuedCardReviews(cardIds: readonly string[]): void {
  const queue = readLocalSyncQueue();
  const remaining = removeCardReviewOperations(queue, cardIds);
  if (remaining.length < queue.length) writeLocalSyncQueue(remaining, false);
}
