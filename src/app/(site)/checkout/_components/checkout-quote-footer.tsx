'use client';

import {
  ArrowLeft,
  Check,
  Copy,
  ExternalLink,
  MessageCircle,
} from 'lucide-react';

import { ActionLink } from '@/components/ui/action-link';
import { Button } from '@/components/ui/button';
import { CHECKOUT_COPY } from '@/constants/checkout.constant';
import { ROUTES } from '@/constants/routes.constant';
import { cn } from '@/utils';
import { withBranch } from '@/utils/branch-url';

interface CheckoutQuoteFooterProps {
  whatsappUrl: string;
  requiresCopy: boolean;
  handoffState: 'idle' | 'ready' | 'popup_blocked' | 'requires_copy';
  copyStatus: 'idle' | 'copied' | 'fallback';
  branchCode: string | null | undefined;
  isBusy: boolean;
  hasBlockingConflicts: boolean;
  onProceedToWhatsApp: () => void;
  onReopenWhatsApp: () => void;
  onCopyMessage: () => void;
  className?: string;
}

export function CheckoutQuoteFooter({
  whatsappUrl,
  requiresCopy,
  handoffState,
  copyStatus,
  branchCode,
  isBusy,
  hasBlockingConflicts,
  onProceedToWhatsApp,
  onReopenWhatsApp,
  onCopyMessage,
  className,
}: CheckoutQuoteFooterProps) {
  return (
    <div className={cn('checkout-review-footer', className)}>
      <p className="checkout-review-cta-hint">
        {CHECKOUT_COPY.QUOTE_WHATSAPP_HINT}
      </p>

      <Button
        type="button"
        variant="primary"
        size="lg"
        loading={isBusy}
        loadingLabel={CHECKOUT_COPY.CTA_PROCEEDING_WHATSAPP}
        disabled={isBusy || hasBlockingConflicts}
        onClick={onProceedToWhatsApp}
        className="checkout-whatsapp-cta"
      >
        <MessageCircle size={20} aria-hidden="true" />
        <span>{CHECKOUT_COPY.CTA_PROCEED_WHATSAPP}</span>
        <ExternalLink size={16} aria-hidden="true" />
      </Button>

      <div className="checkout-review-secondary-actions">
        <div className="checkout-review-utility-group">
          {handoffState !== 'idle' || requiresCopy ? (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onReopenWhatsApp}
              className="ui-button ui-button--secondary ui-button--sm"
            >
              <ExternalLink size={15} aria-hidden="true" />
              {CHECKOUT_COPY.CTA_REOPEN_WHATSAPP}
            </a>
          ) : null}

          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={onCopyMessage}
          >
            {copyStatus === 'copied' ? (
              <>
                <Check size={15} aria-hidden="true" />
                {CHECKOUT_COPY.CTA_COPIED_MESSAGE}
              </>
            ) : (
              <>
                <Copy size={15} aria-hidden="true" />
                {CHECKOUT_COPY.CTA_COPY_MESSAGE}
              </>
            )}
          </Button>
        </div>

        <ActionLink
          href={withBranch(ROUTES.CART, branchCode)}
          variant="ghost"
          size="sm"
          prefetch={false}
        >
          <ArrowLeft size={15} aria-hidden="true" />
          {CHECKOUT_COPY.CTA_BACK_TO_CART}
        </ActionLink>
      </div>
    </div>
  );
}
