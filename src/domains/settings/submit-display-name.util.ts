import { normalizeDisplayName } from '@/lib/auth/display-name';
import type { AuthResult } from '@/lib/auth/types';

export type DisplayNameError = 'invalid' | 'saveFailed';

/** Validates and saves a display name; resolves to null once it is stored. */
export async function submitDisplayName(
  value: string,
  update: (name: string) => Promise<AuthResult>
): Promise<DisplayNameError | null> {
  const name = normalizeDisplayName(value);
  if (name === null) return 'invalid';
  try {
    const result = await update(name);
    return result.ok ? null : 'saveFailed';
  } catch {
    return 'saveFailed';
  }
}
