import { describe, expect, it } from 'vitest';
import type { SyncOperation } from '@/lib/sync/types';
import {
  addsQueueOperation,
  coalesceSyncOperation,
  parseSyncQueue,
  removeCardReviewOperations
} from './local-queue';

function operation(
  entityType: SyncOperation['entityType'],
  entityId: string,
  id: string
): SyncOperation {
  return {
    id,
    entityType,
    operation: 'upsert',
    entityId,
    payload: { version: id },
    createdAt: '2026-10-23T12:00:00.000Z',
    attempts: 0,
    status: 'pending'
  };
}

describe('coalesceSyncOperation', () => {
  it('keeps only the newest pending mutation for a stable entity', () => {
    const first = operation('note', 'note-1', 'first');
    const second = operation('note', 'note-1', 'second');

    expect(coalesceSyncOperation([first], second)).toEqual([second]);
  });

  it('preserves append-only card review events', () => {
    const first = operation('card-review', 'event-1', 'first');
    const second = operation('card-review', 'event-2', 'second');

    expect(coalesceSyncOperation([first], second)).toEqual([first, second]);
  });
});

describe('parseSyncQueue', () => {
  it('keeps the valid operations around a corrupt one', () => {
    const valid = operation('card', 'card-1', 'valid');

    expect(parseSyncQueue([valid, { id: 'corrupt' }])).toEqual([valid]);
  });

  it('reads anything that is not a list as empty', () => {
    expect(parseSyncQueue(undefined)).toEqual([]);
  });
});

describe('addsQueueOperation', () => {
  const raw = (...queue: SyncOperation[]) =>
    JSON.stringify({ version: 1, value: queue });
  const first = operation('card', 'card-1', 'first');

  it('detects a new operation', () => {
    expect(addsQueueOperation(null, raw(first))).toBe(true);
  });

  it('ignores attempt metadata and removals', () => {
    const attempted = { ...first, attempts: 1, lastErrorCode: 'http_503' };

    expect(addsQueueOperation(raw(first), raw(attempted))).toBe(false);
    expect(addsQueueOperation(raw(first), raw())).toBe(false);
    expect(addsQueueOperation(raw(first), null)).toBe(false);
  });
});

describe('removeCardReviewOperations', () => {
  it('drops only the review events of the removed cards', () => {
    const review = (id: string, cardId: string): SyncOperation => ({
      ...operation('card-review', id, id),
      payload: { cardId }
    });
    const cardDelete = operation('card', 'removed', 'card-delete');
    const kept = review('kept', 'other');

    expect(
      removeCardReviewOperations(
        [review('dropped', 'removed'), cardDelete, kept],
        ['removed']
      )
    ).toEqual([cardDelete, kept]);
  });
});
