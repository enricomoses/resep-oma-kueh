import 'server-only';

import { CHAT_LIMITS } from '@/constants/chat.constant';
import { createChatReadClient } from '@/lib/supabase/public-read.server';
import {
  sanitizeChatDisplayText,
  sanitizeChatMultilineText,
} from '@/utils/chat';

export interface RecordChatLogInput {
  requestId: string;
  sessionId: string | null;
  branchId: string | null;
  userMessage: string;
  assistantResponse: string;
  operation: string;
  sourceType: string;
  modelName: string | null;
  toolCallsCount: number;
  toolsUsed: readonly string[];
  responseStatus: 'ok' | 'refused' | 'error';
  durationMs: number;
}

const CHAT_LOG_TIMEOUT_MS = 1_500;

/**
 * Persists an anonymous AI Q&A record into public.chats via least-privilege
 * SECURITY DEFINER RPC. Strictly fail-safe: never throws or degrades user chat UX.
 */
export async function recordChatInteractionLog(
  input: RecordChatLogInput,
): Promise<boolean> {
  const userMessage = sanitizeChatDisplayText(
    input.userMessage,
    CHAT_LIMITS.MAX_MESSAGE_LENGTH,
  );
  const assistantResponse = sanitizeChatMultilineText(
    input.assistantResponse,
    CHAT_LIMITS.MAX_ANSWER_LENGTH,
  );

  if (!userMessage || !assistantResponse) {
    return false;
  }

  try {
    const client = createChatReadClient();
    const { error } = await client
      .rpc('record_chat_log', {
        p_request_id: input.requestId,
        p_session_id: input.sessionId,
        p_branch_id: input.branchId,
        p_user_message: userMessage,
        p_assistant_response: assistantResponse,
        p_operation: input.operation.slice(0, 60),
        p_source_type: input.sourceType.slice(0, 40),
        p_model_name: input.modelName ? input.modelName.slice(0, 80) : null,
        p_tool_calls_count: Math.max(
          0,
          Math.min(Math.trunc(input.toolCallsCount), 20),
        ),
        p_tools_used: input.toolsUsed.slice(0, 20).map((t) => t.slice(0, 60)),
        p_response_status: input.responseStatus,
        p_duration_ms: Math.max(
          0,
          Math.min(Math.round(input.durationMs), 120_000),
        ),
      })
      .abortSignal(AbortSignal.timeout(CHAT_LOG_TIMEOUT_MS));

    return !error;
  } catch {
    return false;
  }
}
