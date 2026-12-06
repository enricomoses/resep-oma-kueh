'use client';

import type { RefObject } from 'react';

import { Feedback } from '@/components/ui/feedback';
import { Textarea } from '@/components/ui/textarea';
import { CHECKOUT_COPY } from '@/constants/checkout.constant';
import { cn } from '@/utils';

interface CheckoutWhatsappPreviewProps {
  messagePreview: string;
  requiresCopy: boolean;
  handoffState: 'idle' | 'ready' | 'popup_blocked' | 'requires_copy';
  copyStatus: 'idle' | 'copied' | 'fallback';
  previewTextareaRef: RefObject<HTMLTextAreaElement | null>;
  className?: string;
}

export function CheckoutWhatsappPreview({
  messagePreview,
  requiresCopy,
  handoffState,
  copyStatus,
  previewTextareaRef,
  className,
}: CheckoutWhatsappPreviewProps) {
  return (
    <div className={cn('space-y-3', className)}>
      <div className="checkout-message-preview-block">
        <label htmlFor="checkout-whatsapp-preview" className="ui-field-label">
          {CHECKOUT_COPY.QUOTE_PREVIEW_MESSAGE_LABEL}
        </label>
        <Textarea
          id="checkout-whatsapp-preview"
          ref={previewTextareaRef}
          readOnly
          rows={5}
          value={messagePreview}
          onClick={(e) => e.currentTarget.select()}
          className="checkout-preview-textarea"
        />
      </div>

      {copyStatus === 'fallback' ? (
        <Feedback tone="info" title="Salin Teks Secara Manual" announce>
          <p className="text-xs">{CHECKOUT_COPY.COPY_FALLBACK_NOTE}</p>
        </Feedback>
      ) : null}

      {requiresCopy || handoffState === 'requires_copy' ? (
        <Feedback
          tone="info"
          title={CHECKOUT_COPY.HANDOFF_LONG_URL_TITLE}
          announce
        >
          <p className="text-xs">{CHECKOUT_COPY.HANDOFF_LONG_URL_DESC}</p>
        </Feedback>
      ) : handoffState === 'popup_blocked' ? (
        <Feedback
          tone="info"
          title={CHECKOUT_COPY.HANDOFF_READY_TITLE}
          announce
        >
          <p className="text-xs">
            {CHECKOUT_COPY.HANDOFF_READY_DESC}{' '}
            {CHECKOUT_COPY.HANDOFF_POPUP_BLOCKED_NOTE}
          </p>
        </Feedback>
      ) : null}
    </div>
  );
}
