import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';
import type { FreeQuotaConfig } from './config';

/** Free words per subject (signed-in user or guest address) per UTC day. */
export const FREE_DAILY_WORDS = 10;
/**
 * Provider attempts per subject per UTC day. Attempts are never refunded, so
 * a request that fails after reaching the provider cannot be retried forever.
 */
export const FREE_DAILY_CALLS = 20;
export const FREE_DAILY_IMAGE_CALLS = 5;

export type FreeQuotaReservation =
  | {
      granted: true;
      /** Words held for this request. */
      words: number;
      /** Words left to the subject after this reservation. */
      remaining: number;
      /** UTC day the reservation belongs to; settling must target it. */
      day: string;
    }
  /** `image`: only image attempts are used up; text can still be captured. */
  | { granted: false; reason: 'subject' | 'global' | 'image' };

export type FreeQuotaStore = {
  reserve(
    subject: string,
    kind: 'text' | 'image',
    words: number
  ): Promise<FreeQuotaReservation>;
  /** Replaces the held words with the used ones and returns what is left. */
  settle(
    subject: string,
    day: string,
    reserved: number,
    used: number
  ): Promise<number>;
  remaining(subject: string): Promise<number>;
};

export class FreeQuotaStoreError extends Error {
  constructor() {
    // Deliberately carries no upstream detail: it may contain credentials.
    super('The free AI quota store is unavailable.');
    this.name = 'FreeQuotaStoreError';
  }
}

type RpcClient = {
  rpc(
    name: string,
    args: Record<string, unknown>
  ): PromiseLike<{ data: unknown; error: unknown }>;
};

const reservationSchema = z
  .array(
    z.object({
      granted: z.int().min(0),
      remaining: z.int().min(0),
      reason: z.enum(['granted', 'subject', 'global', 'image']),
      quota_day: z.iso.date()
    })
  )
  .length(1);
const remainingSchema = z.int().min(0);

export function createFreeQuotaStore(
  client: RpcClient,
  globalDailyWords: number
): FreeQuotaStore {
  const wordLimits = {
    p_subject_words: FREE_DAILY_WORDS,
    p_global_words: globalDailyWords
  };
  // Every successful call costs at least one word, so the same number bounds
  // the provider calls paid for in a day, failed ones included.
  const globalCalls = globalDailyWords;

  async function call<T>(
    name: string,
    args: Record<string, unknown>,
    schema: z.ZodType<T>
  ): Promise<T> {
    let response: { data: unknown; error: unknown };
    try {
      response = await client.rpc(name, args);
    } catch {
      throw new FreeQuotaStoreError();
    }
    if (response.error) throw new FreeQuotaStoreError();
    const parsed = schema.safeParse(response.data);
    if (!parsed.success) throw new FreeQuotaStoreError();
    return parsed.data;
  }

  function remaining(subject: string): Promise<number> {
    return call(
      'ai_free_remaining',
      {
        p_subject: subject,
        ...wordLimits,
        p_subject_calls: FREE_DAILY_CALLS,
        p_global_calls: globalCalls
      },
      remainingSchema
    );
  }

  return {
    remaining,
    async reserve(subject, kind, words) {
      const [row] = await call(
        'ai_free_reserve',
        {
          p_subject: subject,
          p_kind: kind,
          p_words: words,
          ...wordLimits,
          p_subject_calls: FREE_DAILY_CALLS,
          p_subject_image_calls: FREE_DAILY_IMAGE_CALLS,
          p_global_calls: globalCalls
        },
        reservationSchema
      );
      if (!row) throw new FreeQuotaStoreError();
      if (row.reason !== 'granted') {
        // Without the image-limit migration the database answers 'subject' for
        // that limit too. Words and calls left mean it was the image attempts.
        if (kind === 'image' && row.reason === 'subject' && row.remaining > 0) {
          const left = await remaining(subject).catch(() => 0);
          if (left > 0) return { granted: false, reason: 'image' };
        }
        return { granted: false, reason: row.reason };
      }
      if (row.granted < 1 || row.granted > words)
        throw new FreeQuotaStoreError();
      return {
        granted: true,
        words: row.granted,
        remaining: row.remaining,
        day: row.quota_day
      };
    },
    settle(subject, day, reserved, used) {
      return call(
        'ai_free_settle',
        {
          p_subject: subject,
          p_day: day,
          p_reserved: reserved,
          p_used: used,
          ...wordLimits
        },
        remainingSchema
      );
    }
  };
}

/** Server-only: the service role key bypasses row level security. */
export function createSupabaseFreeQuotaStore(
  config: FreeQuotaConfig
): FreeQuotaStore {
  const client = createClient(config.supabaseUrl, config.serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
    global: {
      fetch: (input, init) =>
        fetch(input, { ...init, signal: AbortSignal.timeout(5_000) })
    }
  });
  return createFreeQuotaStore(client, config.globalDailyWords);
}
