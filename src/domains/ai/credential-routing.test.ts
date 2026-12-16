import { describe, expect, it } from 'vitest';
import { resolveCardCaptureCredentials } from './server';

describe('resolveCardCaptureCredentials', () => {
  const requested = { provider: 'openai', model: 'gpt-4o-mini' } as const;

  it('uses saved provider credentials, ignoring transient request keys', () => {
    expect(
      resolveCardCaptureCredentials({
        requestedSelection: requested,
        transientApiKey: 'untrusted-browser-key',
        savedCredential: {
          selection: { provider: 'gemini', model: 'gemini-2.5-flash' },
          apiKey: 'saved-secret'
        }
      })
    ).toEqual({
      selection: { provider: 'gemini', model: 'gemini-2.5-flash' },
      apiKey: 'saved-secret'
    });
  });

  it('uses a typed key when there is no saved credential', () => {
    expect(
      resolveCardCaptureCredentials({
        requestedSelection: requested,
        transientApiKey: 'browser-key',
        savedCredential: null
      })
    ).toEqual({ selection: requested, apiKey: 'browser-key' });
  });

  it('resolves to no own credential without a saved or typed key', () => {
    expect(
      resolveCardCaptureCredentials({
        requestedSelection: requested,
        transientApiKey: undefined,
        savedCredential: null
      })
    ).toBeNull();
  });
});
