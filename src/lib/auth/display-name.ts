export const MAX_DISPLAY_NAME_LENGTH = 60;

/** Trimmed display name, or null when it is empty or longer than the cap. */
export function normalizeDisplayName(value: string): string | null {
  const name = value.trim();
  if (!name || Array.from(name).length > MAX_DISPLAY_NAME_LENGTH) return null;
  return name;
}
