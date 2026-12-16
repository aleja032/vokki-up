import { describeCaptureError, isFreeTierError } from './free-quota-notice';
import { aiMessages } from './messages';
import type { CardCaptureInput, CardCaptureResult } from './types';

export type CaptureRequestResult = {
  source: 'typed' | 'image';
  result: CardCaptureResult;
};

/**
 * Sends the typed text and then the image. Once the text produced candidates
 * they are already paid for, so an image failure of any kind becomes a
 * `partialError` next to them instead of discarding them.
 */
export async function runCaptureRequests({
  text,
  image,
  request,
  readImage
}: {
  text: string;
  image: File | null;
  request: (input: CardCaptureInput) => Promise<CardCaptureResult>;
  readImage: (image: File) => Promise<string>;
}): Promise<{ results: CaptureRequestResult[]; partialError: string }> {
  // One after the other: on the free tier each request reserves words, and
  // an image reserves all that is left, which would starve a parallel text.
  const results: CaptureRequestResult[] = [];
  let partialError = '';
  if (text) {
    results.push({
      source: 'typed',
      result: await request({ kind: 'text', text })
    });
  }
  if (image) {
    try {
      results.push({
        source: 'image',
        result: await request({
          kind: 'image',
          mimeType: image.type as 'image/jpeg' | 'image/png',
          base64: await readImage(image)
        })
      });
    } catch (imageError) {
      if (!results.some(({ result }) => result.candidates.length))
        throw imageError;
      partialError = isFreeTierError(imageError)
        ? describeCaptureError(imageError, aiMessages.flow.failed)
        : aiMessages.flow.imageFailedTextKept;
    }
  }
  return { results, partialError };
}
