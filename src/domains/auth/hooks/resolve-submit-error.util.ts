/** Sends validated values; resolves to a localized message when it fails. */
export type AuthSubmitHandler<Input> = (
  input: Input
) => Promise<string | undefined>;

// A thrown value may carry raw provider text, so only the fallback is shown.
export async function resolveSubmitError<Input>(
  submit: AuthSubmitHandler<Input>,
  input: Input,
  fallback: string
): Promise<string | undefined> {
  try {
    return await submit(input);
  } catch {
    return fallback;
  }
}
