import type { SyncOperation, SyncTransport } from './types';
import { CARDS_ENTITY_TYPES, isCardsEntityType } from './types';

export type CardsSyncDrainStatus =
  | 'idle'
  | 'guest'
  | 'offline'
  | 'synced'
  | 'partial'
  | 'error';

/** What one push did, by operation id, so it can be applied to a newer queue. */
export type CardsSyncOutcome = {
  acceptedIds: ReadonlySet<string>;
  failures: ReadonlyMap<string, string>;
  attemptedAt: string;
};

export type CardsSyncDrainResult = {
  outcome: CardsSyncOutcome;
  status: CardsSyncDrainStatus;
  attemptedCount: number;
  acceptedCount: number;
  errorCode?: string;
};

export async function drainCardsQueue(input: {
  queue: SyncOperation[];
  transport: SyncTransport;
  isAuthenticated: boolean;
  isOnline: boolean;
  now?: Date;
}): Promise<CardsSyncDrainResult> {
  const operations = orderForPush(
    input.queue.filter(operation => isCardsEntityType(operation.entityType))
  );
  if (operations.length === 0) return skippedDrain('idle');
  if (!input.isOnline) return skippedDrain('offline');
  if (!input.isAuthenticated) return skippedDrain('guest');

  const attemptedAt = (input.now ?? new Date()).toISOString();
  const { acceptedIds, failures } = await pushOperations(
    input.transport,
    operations
  );
  const [errorCode] = failures.values();

  return {
    outcome: { acceptedIds, failures, attemptedAt },
    status:
      acceptedIds.size === operations.length
        ? 'synced'
        : acceptedIds.size > 0
          ? 'partial'
          : 'error',
    attemptedCount: operations.length,
    acceptedCount: acceptedIds.size,
    ...(errorCode ? { errorCode } : {})
  };
}

/**
 * Applies a push outcome to the queue as it is now. Operations enqueued during
 * the push, including newer edits that replaced a pushed one, stay untouched.
 */
export function applyDrainOutcome(
  queue: SyncOperation[],
  outcome: CardsSyncOutcome
): SyncOperation[] {
  return queue.flatMap(operation => {
    if (outcome.acceptedIds.has(operation.id)) return [];
    const errorCode = outcome.failures.get(operation.id);
    if (!errorCode) return [operation];
    return [
      {
        ...operation,
        attempts: operation.attempts + 1,
        lastAttemptAt: outcome.attemptedAt,
        lastErrorCode: errorCode
      }
    ];
  });
}

/**
 * The server stores each record on its own, without cascades, so a push writes
 * parents before children and deletes children before parents: cards leave a
 * folder before the folder goes. Queue order holds within the same step.
 */
export function orderForPush(operations: SyncOperation[]): SyncOperation[] {
  return [...operations].sort(
    (left, right) => pushStep(left) - pushStep(right)
  );
}

function pushStep({ entityType, operation }: SyncOperation): number {
  const depth = CARDS_ENTITY_TYPES.indexOf(entityType);
  return operation === 'upsert'
    ? depth
    : CARDS_ENTITY_TYPES.length * 2 - 1 - depth;
}

async function pushOperations(
  transport: SyncTransport,
  operations: SyncOperation[]
): Promise<Pick<CardsSyncOutcome, 'acceptedIds' | 'failures'>> {
  const pushedIds = new Set(operations.map(operation => operation.id));
  try {
    const result = await transport.push(operations);
    const acceptedIds = new Set(
      result.acceptedIds.filter(id => pushedIds.has(id))
    );
    const failures = new Map(
      result.rejectedIds
        .filter(({ id }) => pushedIds.has(id) && !acceptedIds.has(id))
        .map(({ id, reason }) => [id, toErrorCode(reason)])
    );
    for (const id of pushedIds) {
      if (!acceptedIds.has(id) && !failures.has(id)) {
        failures.set(id, 'incomplete_response');
      }
    }
    return { acceptedIds, failures };
  } catch (error) {
    const errorCode = toErrorCode(
      error instanceof Error ? error.message : 'sync_failed'
    );
    return {
      acceptedIds: new Set(),
      failures: new Map([...pushedIds].map(id => [id, errorCode]))
    };
  }
}

function skippedDrain(status: CardsSyncDrainStatus): CardsSyncDrainResult {
  return {
    outcome: { acceptedIds: new Set(), failures: new Map(), attemptedAt: '' },
    status,
    attemptedCount: 0,
    acceptedCount: 0
  };
}

function toErrorCode(reason: string): string {
  const normalized = reason.toLowerCase().replace(/[^a-z0-9_-]/g, '_');
  return normalized.slice(0, 80) || 'sync_failed';
}
