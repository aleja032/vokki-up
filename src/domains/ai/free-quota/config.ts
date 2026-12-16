import { parseSupabaseConfig } from '../../../lib/supabase/config';

export type FreeQuotaConfig = {
  apiKey: string;
  ipHashSecret: string;
  supabaseUrl: string;
  serviceRoleKey: string;
  globalDailyWords: number;
  /**
   * Request header that the hosting platform sets to the client address.
   * `null` means no header can be trusted, so guests get no free tier.
   */
  trustedIpHeader: string | null;
};

type Environment = Record<string, string | undefined>;

const DEFAULT_GLOBAL_DAILY_WORDS = 300;
const MAX_GLOBAL_DAILY_WORDS = 1_000_000;
const MIN_HASH_SECRET_LENGTH = 16;

/**
 * Server-only configuration of the free AI tier. Returns `null` (free tier
 * off) whenever a required value is missing or a provided value is invalid.
 */
export function getFreeQuotaConfig(
  env: Environment = process.env
): FreeQuotaConfig | null {
  const apiKey = env.VOKKI_FREE_GEMINI_API_KEY?.trim();
  const ipHashSecret = env.VOKKI_FREE_IP_HASH_SECRET?.trim();
  const serviceRoleKey = env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  if (!apiKey || !serviceRoleKey || !supabaseUrl) return null;
  if (!ipHashSecret || ipHashSecret.length < MIN_HASH_SECRET_LENGTH)
    return null;
  // Reuses the public-config URL rules; the key argument only has to be set.
  if (!parseSupabaseConfig(supabaseUrl, serviceRoleKey)) return null;

  const globalDailyWords = parseGlobalDailyWords(
    env.VOKKI_FREE_DAILY_GLOBAL_WORDS
  );
  if (globalDailyWords === null) return null;

  return {
    apiKey,
    ipHashSecret,
    supabaseUrl,
    serviceRoleKey,
    globalDailyWords,
    trustedIpHeader:
      env.VOKKI_FREE_TRUSTED_IP_HEADER?.trim().toLowerCase() ||
      (env.VERCEL === '1' ? 'x-vercel-forwarded-for' : null)
  };
}

function parseGlobalDailyWords(value: string | undefined): number | null {
  const trimmed = value?.trim();
  if (!trimmed) return DEFAULT_GLOBAL_DAILY_WORDS;
  if (!/^\d+$/.test(trimmed)) return null;
  const parsed = Number(trimmed);
  return parsed <= MAX_GLOBAL_DAILY_WORDS ? parsed : null;
}
