import { readCardCaptureSession } from '@/domains/ai/card-capture-session';
import {
  captureWithFreeQuota,
  freeUnavailableError
} from '@/domains/ai/free-quota/capture';
import { getFreeQuotaConfig } from '@/domains/ai/free-quota/config';
import { createSupabaseFreeQuotaStore } from '@/domains/ai/free-quota/store';
import { resolveFreeSubject } from '@/domains/ai/free-quota/subject';
import {
  getCardCaptureProvider,
  missingCredentialError,
  resolveCardCaptureCredentials
} from '@/domains/ai/server';
import {
  AiBoundaryError,
  type AiErrorResponse,
  type CardCaptureInput,
  type CardCaptureResult
} from '@/domains/ai/types';
import { validateCardCaptureRequest } from '@/domains/ai/validation';
import { DEFAULT_AI_SELECTION } from '@/lib/ai/catalog';

export async function POST(request: Request): Promise<Response> {
  try {
    const input = validateCardCaptureRequest(await request.json());
    const session = await readCardCaptureSession();
    const credentials = resolveCardCaptureCredentials({
      requestedSelection: input.selection,
      transientApiKey: input.apiKey,
      savedCredential: session.savedCredential
    });
    // An own key is used as is: no quota, and no fallback to the app key.
    const result = credentials
      ? await getCardCaptureProvider(
          credentials.selection,
          credentials.apiKey
        ).captureCards(input.input)
      : await captureOnFreeTier(request, input.input, session.userId);
    return Response.json(result, {
      headers: { 'Cache-Control': 'private, no-store' }
    });
  } catch (error) {
    return toErrorResponse(error);
  }
}

async function captureOnFreeTier(
  request: Request,
  input: CardCaptureInput,
  userId: string | null
): Promise<CardCaptureResult> {
  const config = getFreeQuotaConfig();
  if (!config) throw missingCredentialError(userId !== null);
  if (request.headers.get('sec-fetch-site') === 'cross-site')
    throw new AiBoundaryError(
      'INVALID_REQUEST',
      'Cross-site requests are not allowed.',
      403
    );

  const subject = resolveFreeSubject({
    userId,
    headers: request.headers,
    secret: config.ipHashSecret,
    trustedIpHeader: config.trustedIpHeader,
    isDevelopment: process.env.NODE_ENV === 'development'
  });
  if (!subject) throw freeUnavailableError();

  // The model is fixed: the client's selection must not pick what we pay for.
  const provider = getCardCaptureProvider(DEFAULT_AI_SELECTION, config.apiKey);
  return captureWithFreeQuota({
    subject,
    input,
    store: createSupabaseFreeQuotaStore(config),
    captureCards: captureInput => provider.captureCards(captureInput)
  });
}

function toErrorResponse(error: unknown): Response {
  const boundaryError =
    error instanceof AiBoundaryError
      ? error
      : error instanceof SyntaxError
        ? new AiBoundaryError(
            'INVALID_REQUEST',
            'The request body must be valid JSON.',
            400
          )
        : new AiBoundaryError(
            'INTERNAL_ERROR',
            'The capability request could not be completed.',
            500
          );
  const payload: AiErrorResponse = {
    error: { code: boundaryError.code, message: boundaryError.message }
  };
  return Response.json(payload, {
    status: boundaryError.status,
    headers: { 'Cache-Control': 'private, no-store' }
  });
}
