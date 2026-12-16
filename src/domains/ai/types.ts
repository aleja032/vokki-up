import type { AiSelection } from '../../lib/ai/catalog';

export type AiCapability = 'card-capture' | 'writing-feedback';

export type CardCaptureInput =
  | { kind: 'text'; text: string }
  | { kind: 'image'; mimeType: 'image/jpeg' | 'image/png'; base64: string };

export type CardCaptureRequest = {
  selection: AiSelection;
  input: CardCaptureInput;
  apiKey?: string;
};

export type CardCandidate = {
  word: string;
  original?: string;
  meaning: string;
  phonetics: string;
  example: string;
  partOfSpeech: string;
  relatedWords: string[];
};

export type CardCaptureResult = {
  mock?: true;
  candidates: CardCandidate[];
  notice?: string;
  /** Present only when the capture ran on the free tier. */
  freeQuota?: {
    remaining: number;
    limit: number;
    /** The provider returned more candidates than the reservation allowed. */
    truncated?: true;
  };
};

export type FreeQuotaStatus =
  | { status: 'own-key' }
  | { status: 'unavailable' }
  | { status: 'free'; remaining: number; limit: number };

export const CAPTURE_PROPOSAL_STATUSES = [
  'pending',
  'accepted',
  'rejected'
] as const;
export type CaptureProposalStatus = (typeof CAPTURE_PROPOSAL_STATUSES)[number];

export type CaptureProposal = CardCandidate & {
  id: string;
  source: 'typed' | 'image';
  original: string;
  groupId: string;
  status: CaptureProposalStatus;
};

/** Summary of a card created from accepted proposals (shown in the created step). */
export type CapturedCardSummary = {
  id: string;
  term: string;
  meaning: string;
  partOfSpeech: string;
};

/**
 * What the capture flow needs from the card library. The route layer provides
 * it so the ai domain never imports the cards domain.
 */
export type CaptureLibrary = {
  groups: Array<{ id: string; name: string; tone?: string }>;
  partsOfSpeech: readonly string[];
  isReady: boolean;
  /** Persists the accepted candidates as cards of the group and summarizes them. */
  saveAccepted: (
    accepted: CardCandidate[],
    groupId: string
  ) => CapturedCardSummary[];
};

export type WritingFeedbackRequest = {
  selection: AiSelection;
  category: 'journal' | 'email' | 'story' | 'opinion';
  prompt: string;
  text: string;
};

export type WritingFeedbackResult = {
  mock: true;
  overallScore: number;
  metrics: {
    clarity: number;
    vocabulary: number;
    grammar: number;
  };
  summary: string;
  corrections: Array<{
    original: string;
    suggestion: string;
    explanation: string;
  }>;
};

export type AiErrorCode =
  | 'INVALID_REQUEST'
  | 'INVALID_SELECTION'
  | 'AUTH_REQUIRED'
  | 'CAPABILITY_UNAVAILABLE'
  | 'FREE_QUOTA_EXHAUSTED'
  | 'FREE_UNAVAILABLE'
  | 'FREE_TEXT_TOO_LONG'
  | 'FREE_IMAGE_LIMIT'
  | 'INTERNAL_ERROR';

export type AiErrorResponse = {
  error: { code: AiErrorCode; message: string };
};

export class AiBoundaryError extends Error {
  constructor(
    public readonly code: AiErrorCode,
    message: string,
    public readonly status: number
  ) {
    super(message);
    this.name = 'AiBoundaryError';
  }
}

export interface AiCapabilityProvider {
  captureCards(input: CardCaptureInput): Promise<CardCaptureResult>;
  provideWritingFeedback(
    input: Omit<WritingFeedbackRequest, 'selection'>
  ): Promise<WritingFeedbackResult>;
}
