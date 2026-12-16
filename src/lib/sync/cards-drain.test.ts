import { describe, expect, it, vi } from 'vitest';
import type { SyncOperation, SyncTransport } from './types';
import {
  applyDrainOutcome,
  drainCardsQueue,
  orderForPush
} from './cards-drain';

function operation(
  entityType: SyncOperation['entityType'],
  id: string,
  kind: SyncOperation['operation'] = 'upsert'
): SyncOperation {
  return {
    id,
    entityType,
    operation: kind,
    entityId: `${entityType}-1`,
    payload: { name: 'example' },
    createdAt: '2026-10-23T12:00:00.000Z',
    attempts: 0,
    status: 'pending'
  };
}

describe('drainCardsQueue', () => {
  it('keeps guest or offline operations local without calling transport', async () => {
    const push = vi.fn<SyncTransport['push']>();
    const queue = [operation('card', 'card-op')];

    const result = await drainCardsQueue({
      queue,
      transport: { push },
      isAuthenticated: false,
      isOnline: true
    });

    expect(push).not.toHaveBeenCalled();
    expect(applyDrainOutcome(queue, result.outcome)).toEqual(queue);
    expect(result.status).toBe('guest');
  });

  it('removes accepted Cards operations and preserves unrelated entities', async () => {
    const queue = [
      operation('card', 'accepted'),
      operation('card-group', 'rejected'),
      operation('note', 'local-note')
    ];
    const push = vi.fn<SyncTransport['push']>().mockResolvedValue({
      acceptedIds: ['accepted'],
      rejectedIds: [{ id: 'rejected', reason: 'schema_unavailable' }]
    });

    const result = await drainCardsQueue({
      queue,
      transport: { push },
      isAuthenticated: true,
      isOnline: true,
      now: new Date('2026-10-23T12:00:00.000Z')
    });
    const remaining = applyDrainOutcome(queue, result.outcome);

    expect(push).toHaveBeenCalledWith([queue[1], queue[0]]);
    expect(remaining.map(item => item.id)).toEqual(['rejected', 'local-note']);
    expect(remaining[0]).toMatchObject({
      attempts: 1,
      lastAttemptAt: '2026-10-23T12:00:00.000Z',
      lastErrorCode: 'schema_unavailable'
    });
    expect(result.status).toBe('partial');
  });

  it('leaves failed operations retryable and increments attempts', async () => {
    const queue = [operation('card-review', 'review-op')];
    const push = vi
      .fn<SyncTransport['push']>()
      .mockRejectedValue(new Error('network_error'));

    const result = await drainCardsQueue({
      queue,
      transport: { push },
      isAuthenticated: true,
      isOnline: true,
      now: new Date('2026-10-23T12:00:00.000Z')
    });
    const remaining = applyDrainOutcome(queue, result.outcome);

    expect(remaining).toHaveLength(1);
    expect(remaining[0]).toMatchObject({
      attempts: 1,
      lastErrorCode: 'network_error'
    });
    expect(result.status).toBe('error');
  });
});

describe('applyDrainOutcome', () => {
  const attemptedAt = '2026-10-23T12:00:00.000Z';

  it('keeps operations enqueued while the push was in flight', () => {
    const newerEdit = operation('card', 'newer-edit');
    const added = operation('card-review', 'added');

    expect(
      applyDrainOutcome([newerEdit, added], {
        acceptedIds: new Set(['replaced-edit']),
        failures: new Map(),
        attemptedAt
      })
    ).toEqual([newerEdit, added]);
  });

  it('does not mark a replacement with the failure of the replaced edit', () => {
    const newerEdit = operation('card', 'newer-edit');

    expect(
      applyDrainOutcome([newerEdit], {
        acceptedIds: new Set(),
        failures: new Map([['replaced-edit', 'http_503']]),
        attemptedAt
      })
    ).toEqual([newerEdit]);
  });
});

describe('orderForPush', () => {
  it('writes parents first and deletes children first', () => {
    const queue = [
      operation('card-group', 'group-delete', 'delete'),
      operation('card-review', 'review'),
      operation('card', 'card-delete', 'delete'),
      operation('card', 'card-move'),
      operation('card-schedule', 'schedule-delete', 'delete'),
      operation('card-group', 'others')
    ];

    expect(orderForPush(queue).map(item => item.id)).toEqual([
      'others',
      'card-move',
      'review',
      'schedule-delete',
      'card-delete',
      'group-delete'
    ]);
  });

  it('keeps queue order within the same step', () => {
    const queue = [operation('card', 'first'), operation('card', 'second')];

    expect(orderForPush(queue)).toEqual(queue);
  });
});
