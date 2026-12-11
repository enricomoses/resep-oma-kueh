import 'server-only';

import { CHAT_COPY } from '@/constants/chat.constant';

export class ChatServerError extends Error {
  readonly code: 'RATE_LIMITED' | 'TIMEOUT' | 'UPSTREAM_ERROR';
  readonly statusCode: 429 | 503 | 504;
  readonly retryAfterSeconds?: number;
  readonly diagnosticReason?: string;

  constructor(
    message: string,
    code: 'RATE_LIMITED' | 'TIMEOUT' | 'UPSTREAM_ERROR',
    statusCode: 429 | 503 | 504,
    retryAfterSeconds?: number,
    diagnosticReason?: string,
  ) {
    super(message);
    this.name = 'ChatServerError';
    this.code = code;
    this.statusCode = statusCode;
    this.retryAfterSeconds = retryAfterSeconds;
    this.diagnosticReason = diagnosticReason;
  }
}

export class ChatRateLimitError extends ChatServerError {
  constructor(retryAfterSeconds: number) {
    super(CHAT_COPY.RATE_LIMIT_MESSAGE, 'RATE_LIMITED', 429, retryAfterSeconds);
    this.name = 'ChatRateLimitError';
  }
}

export class ChatTimeoutError extends ChatServerError {
  constructor(message: string = CHAT_COPY.TIMEOUT_MESSAGE) {
    super(message, 'TIMEOUT', 504);
    this.name = 'ChatTimeoutError';
  }
}

export class ChatUpstreamError extends ChatServerError {
  constructor(
    message: string = CHAT_COPY.OUTAGE_MESSAGE,
    diagnosticReason?: string,
  ) {
    super(message, 'UPSTREAM_ERROR', 503, undefined, diagnosticReason);
    this.name = 'ChatUpstreamError';
  }
}

export class ChatLimiterUnavailableError extends ChatServerError {
  constructor(message: string = CHAT_COPY.AI_UNAVAILABLE_MESSAGE) {
    super(message, 'UPSTREAM_ERROR', 503);
    this.name = 'ChatLimiterUnavailableError';
  }
}

export class ChatGenerativeQuotaError extends ChatServerError {
  constructor(message: string = CHAT_COPY.AI_QUOTA_EXCEEDED_MESSAGE) {
    super(message, 'RATE_LIMITED', 429, 3600);
    this.name = 'ChatGenerativeQuotaError';
  }
}
