import { describe, expect, it } from 'vitest';
import { getFreeQuotaConfig } from './config';

const complete = {
  VOKKI_FREE_GEMINI_API_KEY: 'free-app-key',
  VOKKI_FREE_IP_HASH_SECRET: 'a-secret-with-enough-length',
  NEXT_PUBLIC_SUPABASE_URL: 'https://project.supabase.co',
  SUPABASE_SERVICE_ROLE_KEY: 'service-role'
};

describe('getFreeQuotaConfig', () => {
  it('reads a complete configuration with the default global cap', () => {
    expect(getFreeQuotaConfig(complete)).toEqual({
      apiKey: 'free-app-key',
      ipHashSecret: 'a-secret-with-enough-length',
      supabaseUrl: 'https://project.supabase.co',
      serviceRoleKey: 'service-role',
      globalDailyWords: 300,
      trustedIpHeader: null
    });
  });

  it.each(Object.keys(complete))('disables the free tier without %s', name => {
    expect(getFreeQuotaConfig({ ...complete, [name]: ' ' })).toBeNull();
  });

  it('disables the free tier with a short hashing secret', () => {
    expect(
      getFreeQuotaConfig({ ...complete, VOKKI_FREE_IP_HASH_SECRET: 'short' })
    ).toBeNull();
  });

  it('accepts a custom global cap', () => {
    expect(
      getFreeQuotaConfig({ ...complete, VOKKI_FREE_DAILY_GLOBAL_WORDS: '50' })
        ?.globalDailyWords
    ).toBe(50);
  });

  it.each(['abc', '-1', '1.5', '99999999999'])(
    'fails closed on the invalid global cap %s',
    value => {
      expect(
        getFreeQuotaConfig({
          ...complete,
          VOKKI_FREE_DAILY_GLOBAL_WORDS: value
        })
      ).toBeNull();
    }
  );

  it('trusts the Vercel header only when running on Vercel', () => {
    expect(
      getFreeQuotaConfig({ ...complete, VERCEL: '1' })?.trustedIpHeader
    ).toBe('x-vercel-forwarded-for');
  });

  it('prefers an explicitly configured platform header', () => {
    expect(
      getFreeQuotaConfig({
        ...complete,
        VERCEL: '1',
        VOKKI_FREE_TRUSTED_IP_HEADER: 'CF-Connecting-IP'
      })?.trustedIpHeader
    ).toBe('cf-connecting-ip');
  });
});
