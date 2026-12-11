'use client';

import { CHAT_COPY } from '@/constants/chat.constant';
import type { ChatErrorState, ChatUiMessage } from '@/hooks/use-chat';
import type { PublicBranch } from '@/types/branch';
import { cn } from '@/utils';

import { AskOmaAssistantBubble } from './ask-oma-assistant-bubble';
import { AskOmaErrorBubble } from './ask-oma-error-bubble';
import { AskOmaQuickPrompts } from './ask-oma-quick-prompts';
import { AskOmaRecommendations } from './ask-oma-recommendations';

interface AskOmaMessagesProps {
  messages: readonly ChatUiMessage[];
  quickPrompts: readonly string[];
  isSending: boolean;
  branchNotice: string | null;
  errorState: ChatErrorState | null;
  branches: readonly PublicBranch[];
  onSelectQuickPrompt: (prompt: string) => void;
  onRetry: () => void;
  className?: string;
}

export function AskOmaMessages({
  messages,
  quickPrompts,
  isSending,
  branchNotice,
  errorState,
  branches,
  onSelectQuickPrompt,
  onRetry,
  className,
}: AskOmaMessagesProps) {
  return (
    <div
      className={cn('chat-messages', className)}
      role="log"
      aria-live="polite"
      aria-relevant="additions"
    >
      <AskOmaAssistantBubble>
        <p className="chat-bubble-text">{CHAT_COPY.WELCOME}</p>
        {messages.length === 0 ? (
          <AskOmaQuickPrompts
            prompts={quickPrompts}
            ariaLabel="Pertanyaan cepat"
            keyPrefix="welcome"
            disabled={isSending}
            onSelect={onSelectQuickPrompt}
          />
        ) : null}
      </AskOmaAssistantBubble>

      {branchNotice ? (
        <p className="chat-status-banner" role="status">
          {branchNotice}
        </p>
      ) : null}

      {messages.map((msg) =>
        msg.role === 'user' ? (
          <div key={msg.id} className="chat-bubble chat-bubble--user">
            <p className="chat-bubble-text">{msg.text}</p>
          </div>
        ) : (
          <AskOmaAssistantBubble key={msg.id}>
            <p className="chat-bubble-text">{msg.text}</p>

            {msg.items && msg.items.length > 0 ? (
              <AskOmaRecommendations items={msg.items} />
            ) : null}

            {msg.quickPrompts && msg.quickPrompts.length > 0 ? (
              <AskOmaQuickPrompts
                prompts={msg.quickPrompts}
                ariaLabel="Saran lanjutan"
                keyPrefix={msg.id}
                disabled={isSending}
                onSelect={onSelectQuickPrompt}
              />
            ) : null}

            {msg.notice ? (
              <p className="chat-bubble-notice">{msg.notice}</p>
            ) : null}
          </AskOmaAssistantBubble>
        ),
      )}

      {isSending ? (
        <p className="chat-status-banner" role="status">
          {CHAT_COPY.SENDING_CTA}
        </p>
      ) : null}

      {errorState ? (
        <AskOmaErrorBubble
          errorState={errorState}
          branches={branches}
          isSending={isSending}
          onRetry={onRetry}
        />
      ) : null}
    </div>
  );
}
