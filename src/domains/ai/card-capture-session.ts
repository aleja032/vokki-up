import { decryptCredential } from '@/lib/security/ai-credentials';
import { isMissingSessionError } from '@/lib/supabase/auth-session.util';
import {
  createSupabaseServerClient,
  SupabaseConfigurationError
} from '@/lib/supabase/server-client';
import type { AiSelection } from '../../lib/ai/catalog';
import { AiBoundaryError } from './types';
import { validateAiSelection } from './validation';

export type CardCaptureSession = {
  userId: string | null;
  savedCredential: { selection: AiSelection; apiKey: string } | null;
};

/**
 * Reads who is asking and their saved provider credential. Any failure to
 * verify either one throws, so a broken lookup is never mistaken for "no key"
 * (which would move the request onto the free tier).
 */
export async function readCardCaptureSession(): Promise<CardCaptureSession> {
  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.getUser();
    if (error && !isMissingSessionError(error)) throw unverifiable();
    if (!data.user) return { userId: null, savedCredential: null };

    const { data: row, error: credentialError } = await supabase
      .from('ai_provider_credentials')
      .select('provider,model,key_ciphertext,key_iv,key_auth_tag')
      .eq('user_id', data.user.id)
      .maybeSingle();
    if (credentialError)
      throw new AiBoundaryError(
        'CAPABILITY_UNAVAILABLE',
        'Saved provider credentials are unavailable.',
        503
      );
    if (!row) return { userId: data.user.id, savedCredential: null };

    return {
      userId: data.user.id,
      savedCredential: {
        selection: validateAiSelection({
          provider: row.provider,
          model: row.model
        }),
        apiKey: decryptCredential({
          ciphertext: row.key_ciphertext,
          iv: row.key_iv,
          authTag: row.key_auth_tag
        })
      }
    };
  } catch (error) {
    if (error instanceof AiBoundaryError) throw error;
    if (error instanceof SupabaseConfigurationError)
      return { userId: null, savedCredential: null };
    throw unverifiable();
  }
}

function unverifiable(): AiBoundaryError {
  return new AiBoundaryError(
    'CAPABILITY_UNAVAILABLE',
    'Authentication could not be verified. Try again.',
    503
  );
}
