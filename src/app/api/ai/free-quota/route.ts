import { readCardCaptureSession } from '@/domains/ai/card-capture-session';
import { getFreeQuotaConfig } from '@/domains/ai/free-quota/config';
import {
  createSupabaseFreeQuotaStore,
  FREE_DAILY_WORDS
} from '@/domains/ai/free-quota/store';
import { resolveFreeSubject } from '@/domains/ai/free-quota/subject';
import type { FreeQuotaStatus } from '@/domains/ai/types';

/** What the UI may say about the free tier. Informational: POST enforces it. */
export async function GET(request: Request): Promise<Response> {
  return Response.json(await readStatus(request), {
    headers: { 'Cache-Control': 'private, no-store' }
  });
}

async function readStatus(request: Request): Promise<FreeQuotaStatus> {
  try {
    const session = await readCardCaptureSession();
    if (session.savedCredential) return { status: 'own-key' };

    const config = getFreeQuotaConfig();
    if (!config) return { status: 'unavailable' };
    const subject = resolveFreeSubject({
      userId: session.userId,
      headers: request.headers,
      secret: config.ipHashSecret,
      trustedIpHeader: config.trustedIpHeader,
      isDevelopment: process.env.NODE_ENV === 'development'
    });
    if (!subject) return { status: 'unavailable' };

    return {
      status: 'free',
      remaining: await createSupabaseFreeQuotaStore(config).remaining(subject),
      limit: FREE_DAILY_WORDS
    };
  } catch {
    return { status: 'unavailable' };
  }
}
