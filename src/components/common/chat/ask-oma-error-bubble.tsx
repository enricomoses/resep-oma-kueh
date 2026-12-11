'use client';

import {
  AlertCircle,
  ArrowUpRight,
  MessageCircle,
  RotateCw,
} from 'lucide-react';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { CHAT_COPY } from '@/constants/chat.constant';
import { ROUTES } from '@/constants/routes.constant';
import type { ChatErrorState } from '@/hooks/use-chat';
import type { PublicBranch } from '@/types/branch';
import { cn } from '@/utils';

import { AskOmaAssistantBubble } from './ask-oma-assistant-bubble';

interface AskOmaErrorBubbleProps {
  errorState: ChatErrorState;
  branches: readonly PublicBranch[];
  isSending: boolean;
  onRetry: () => void;
  className?: string;
}

export function AskOmaErrorBubble({
  errorState,
  branches,
  isSending,
  onRetry,
  className,
}: AskOmaErrorBubbleProps) {
  const waContacts = branches
    .map((b) => ({
      id: b.id,
      branchName: b.name,
      ariaLabel: `WhatsApp ${b.name}`,
      digits: b.whatsappNumber.replace(/\D/g, ''),
    }))
    .filter((entry) => entry.digits.length >= 8);

  return (
    <AskOmaAssistantBubble
      className={cn('chat-error-row', className)}
      bubbleClassName="chat-bubble--error"
    >
      <div className="chat-error-content" role="alert">
        <div className="chat-error-header">
          <AlertCircle
            size={16}
            strokeWidth={2}
            aria-hidden="true"
            className="chat-error-icon"
          />
          <p className="chat-error-title">Ask Oma tidak dapat menjawab</p>
        </div>

        <p className="chat-error-message">{errorState.message}</p>

        <div className="chat-error-primary-action">
          <Button
            type="button"
            size="sm"
            variant="primary"
            disabled={isSending}
            onClick={onRetry}
            className="chat-error-retry-btn"
          >
            <RotateCw size={14} aria-hidden="true" />
            <span>{CHAT_COPY.RETRY_CTA}</span>
          </Button>
        </div>

        <div className="chat-error-fallback">
          <p className="chat-error-fallback-label">
            Atau hubungi admin cabang via WhatsApp:
          </p>
          <div className="chat-error-fallback-grid">
            {waContacts.length > 0 ? (
              waContacts.map((wa) => (
                <a
                  key={wa.id}
                  href={`https://wa.me/${wa.digits}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={wa.ariaLabel}
                  className="chat-fallback-chip"
                >
                  <MessageCircle
                    size={14}
                    aria-hidden="true"
                    className="chat-fallback-chip-icon"
                  />
                  <span className="chat-fallback-chip-label">
                    {wa.branchName}
                  </span>
                  <ArrowUpRight
                    size={13}
                    aria-hidden="true"
                    className="chat-fallback-chip-arrow"
                  />
                </a>
              ))
            ) : (
              <Link href={ROUTES.CONTACT} className="chat-fallback-chip">
                <MessageCircle
                  size={14}
                  aria-hidden="true"
                  className="chat-fallback-chip-icon"
                />
                <span className="chat-fallback-chip-label">
                  Hubungi Admin Cabang
                </span>
                <ArrowUpRight
                  size={13}
                  aria-hidden="true"
                  className="chat-fallback-chip-arrow"
                />
              </Link>
            )}
          </div>
        </div>
      </div>
    </AskOmaAssistantBubble>
  );
}
