import { describe, expect, it } from 'vitest';
import { resolveFreeSubject } from './subject';

const base = {
  userId: null,
  secret: 'a-secret-with-enough-length',
  trustedIpHeader: 'x-vercel-forwarded-for',
  isDevelopment: false
};
const from = (address: string, header = 'x-vercel-forwarded-for') =>
  resolveFreeSubject({
    ...base,
    headers: new Headers({ [header]: address })
  });

describe('resolveFreeSubject', () => {
  it('uses the user id for signed-in people', () => {
    expect(
      resolveFreeSubject({ ...base, userId: 'abc-123', headers: new Headers() })
    ).toBe('user:abc-123');
  });

  it('hashes the guest address instead of storing it', () => {
    const subject = from('203.0.113.7');
    expect(subject).toMatch(/^ip:[0-9a-f]{64}$/);
    expect(subject).not.toContain('203');
    expect(from('203.0.113.7')).toBe(subject);
    expect(from('203.0.113.8')).not.toBe(subject);
  });

  it('depends on the server secret', () => {
    expect(
      resolveFreeSubject({
        ...base,
        secret: 'another-secret-long-enough',
        headers: new Headers({ 'x-vercel-forwarded-for': '203.0.113.7' })
      })
    ).not.toBe(from('203.0.113.7'));
  });

  it('ignores X-Forwarded-For unless it is the configured platform header', () => {
    expect(from('203.0.113.7', 'x-forwarded-for')).toBeNull();
  });

  it('takes the entry appended last, so prepended values cannot mint subjects', () => {
    expect(from('1.1.1.1, 203.0.113.7')).toBe(from('203.0.113.7'));
    expect(from('2.2.2.2, 203.0.113.7')).toBe(from('203.0.113.7'));
  });

  it('groups IPv6 guests by their /64 network', () => {
    expect(from('2001:db8:1:2::1')).toBe(from('2001:0db8:0001:0002:ffff::9'));
    expect(from('2001:db8:1:2::1')).not.toBe(from('2001:db8:1:3::1'));
  });

  it('treats IPv4-mapped IPv6 as the IPv4 address', () => {
    expect(from('::ffff:203.0.113.7')).toBe(from('203.0.113.7'));
  });

  it.each(['', 'unknown', '999.1.1.1'])('refuses the value "%s"', value => {
    expect(from(value)).toBeNull();
  });

  it('refuses guests when no header is trusted', () => {
    expect(
      resolveFreeSubject({
        ...base,
        trustedIpHeader: null,
        headers: new Headers({ 'x-vercel-forwarded-for': '203.0.113.7' })
      })
    ).toBeNull();
  });

  it('gives local development one shared guest subject', () => {
    expect(
      resolveFreeSubject({
        ...base,
        trustedIpHeader: null,
        isDevelopment: true,
        headers: new Headers()
      })
    ).toMatch(/^ip:[0-9a-f]{64}$/);
  });
});
