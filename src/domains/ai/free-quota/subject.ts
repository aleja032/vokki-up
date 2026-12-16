import { createHmac } from 'node:crypto';
import { isIP } from 'node:net';

/**
 * Identifies who a free-tier request is counted against: the user id when
 * signed in, otherwise a keyed hash of the client network address.
 *
 * The address is read only from `trustedIpHeader`, a header that the hosting
 * platform sets (or overwrites) itself. `X-Forwarded-For` is client-controlled
 * in general and is never read implicitly. If the header holds a list, only
 * the last entry is used: that is the one appended by the closest proxy.
 *
 * Returns `null` when a guest cannot be identified; callers must refuse.
 */
export function resolveFreeSubject(input: {
  userId: string | null;
  headers: Headers;
  secret: string;
  trustedIpHeader: string | null;
  isDevelopment: boolean;
}): string | null {
  if (input.userId) return `user:${input.userId}`;

  const raw = input.trustedIpHeader
    ? input.headers.get(input.trustedIpHeader)
    : null;
  let network = raw ? toNetwork(raw.split(',').at(-1)?.trim() ?? '') : null;
  if (!network && input.isDevelopment) network = 'local-development';
  if (!network) return null;

  return `ip:${createHmac('sha256', input.secret).update(network).digest('hex')}`;
}

function toNetwork(address: string): string | null {
  const version = isIP(address);
  if (version === 4) return address;
  if (version !== 6) return null;

  const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i.exec(address);
  if (mapped?.[1]) return mapped[1];

  // One subscriber usually owns a whole /64, so finer grain would hand out a
  // new allowance per address.
  const [head = '', tail] = address.split('%')[0]!.split('::');
  const before = head ? head.split(':') : [];
  const after = tail ? tail.split(':') : [];
  const missing = tail === undefined ? 0 : 8 - before.length - after.length;
  const groups = [...before, ...Array<string>(missing).fill('0'), ...after];
  return groups
    .slice(0, 4)
    .map(group => parseInt(group, 16).toString(16))
    .join(':');
}
