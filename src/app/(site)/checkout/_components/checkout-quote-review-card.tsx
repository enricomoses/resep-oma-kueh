'use client';

import { Info } from 'lucide-react';
import type { ReactNode, RefObject } from 'react';

import { OrderTotalsSummary } from '@/components/common/commerce/order-totals-summary';
import { Badge } from '@/components/ui/badge';
import { Dialog } from '@/components/ui/dialog';
import { Feedback } from '@/components/ui/feedback';
import {
  CHECKOUT_COPY,
  CHECKOUT_WARNING_CODES,
} from '@/constants/checkout.constant';
import type { CheckoutPrepareResponse } from '@/types/checkout';
import { cn } from '@/utils';
import { formatJakartaDateLong } from '@/utils/checkout';

import { CheckoutQuoteFooter } from './checkout-quote-footer';
import { CheckoutQuoteLineRow } from './checkout-quote-line-row';
import { CheckoutWhatsappPreview } from './checkout-whatsapp-preview';

interface CheckoutQuoteReviewCardProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  quote: CheckoutPrepareResponse;
  hasPriceChangedWarning: boolean;
  handoffState: 'idle' | 'ready' | 'popup_blocked' | 'requires_copy';
  copyStatus: 'idle' | 'copied' | 'fallback';
  shippingBanner: { title: string; body: string } | null;
  customerName: string;
  method: 'delivery' | 'pickup';
  requestedDate: string;
  branchCode: string | null | undefined;
  isBusy: boolean;
  hasBlockingConflicts: boolean;
  previewTextareaRef: RefObject<HTMLTextAreaElement | null>;
  onProceedToWhatsApp: () => void;
  onReopenWhatsApp: () => void;
  onCopyMessage: () => void;
  className?: string;
}

export function CheckoutQuoteReviewCard({
  open,
  onOpenChange,
  quote,
  hasPriceChangedWarning,
  handoffState,
  copyStatus,
  shippingBanner,
  customerName,
  method,
  requestedDate,
  branchCode,
  isBusy,
  hasBlockingConflicts,
  previewTextareaRef,
  onProceedToWhatsApp,
  onReopenWhatsApp,
  onCopyMessage,
  className,
}: CheckoutQuoteReviewCardProps) {
  const priceWarnings = quote.warnings.filter(
    (w) => w.code === CHECKOUT_WARNING_CODES.PRICE_CHANGED,
  );
  const infoWarnings = quote.warnings.filter(
    (w) => w.code !== CHECKOUT_WARNING_CODES.PRICE_CHANGED,
  );

  const infoNotes: { key: string; content: ReactNode }[] = [
    ...infoWarnings.map((warning) => ({
      key: warning.code,
      content: warning.message,
    })),
    ...(shippingBanner
      ? [
          {
            key: 'shipping-banner',
            content: (
              <>
                <strong>{shippingBanner.title}:</strong> {shippingBanner.body}
              </>
            ),
          },
        ]
      : []),
  ];

  const footerContent = (
    <CheckoutQuoteFooter
      whatsappUrl={quote.whatsappUrl}
      requiresCopy={quote.requiresCopy}
      handoffState={handoffState}
      copyStatus={copyStatus}
      branchCode={branchCode}
      isBusy={isBusy}
      hasBlockingConflicts={hasBlockingConflicts}
      onProceedToWhatsApp={onProceedToWhatsApp}
      onReopenWhatsApp={onReopenWhatsApp}
      onCopyMessage={onCopyMessage}
    />
  );

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={CHECKOUT_COPY.QUOTE_REVIEW_TITLE}
      description={CHECKOUT_COPY.QUOTE_REVIEW_SUBTITLE}
      footer={footerContent}
      className={cn('checkout-review-dialog', className)}
    >
      <div className="checkout-review-modal-body">
        <div className="checkout-review-meta-row">
          {hasPriceChangedWarning || handoffState !== 'idle' ? (
            <Badge tone={hasPriceChangedWarning ? 'danger' : 'success'}>
              {hasPriceChangedWarning
                ? 'Harga Diperbarui Server'
                : 'Siap Lanjut ke WhatsApp'}
            </Badge>
          ) : null}
          <span className="text-cocoa text-xs">
            Cabang: <strong>{quote.branch.name}</strong>
          </span>
        </div>

        {priceWarnings.length > 0 ? (
          <div className="space-y-3">
            {priceWarnings.map((warning) => (
              <Feedback
                key={warning.code}
                tone="error"
                title="Perubahan Harga Terdeteksi"
                announce
              >
                <p className="text-xs">{warning.message}</p>
              </Feedback>
            ))}
          </div>
        ) : null}

        <dl className="checkout-fulfillment-summary">
          <div className="checkout-fulfillment-item">
            <dt>Pemesan</dt>
            <dd>{customerName}</dd>
          </div>
          <div className="checkout-fulfillment-item">
            <dt>Metode</dt>
            <dd>
              {method === 'delivery'
                ? CHECKOUT_COPY.METHOD_DELIVERY_LABEL
                : CHECKOUT_COPY.METHOD_PICKUP_LABEL}
            </dd>
          </div>
          <div className="checkout-fulfillment-item">
            <dt>Tanggal</dt>
            <dd>{formatJakartaDateLong(requestedDate)}</dd>
          </div>
        </dl>

        <div className="checkout-quote-lines">
          {quote.lines.map((line) => (
            <CheckoutQuoteLineRow
              key={`${line.variantId}-${line.options.map((o) => o.choiceId).join(',')}`}
              line={line}
            />
          ))}
        </div>

        <OrderTotalsSummary
          subtotalIdr={quote.subtotalIdr}
          discountIdr={quote.discountIdr}
          estimatedTotalIdr={quote.estimatedTotalIdr}
          showZeroDiscount
          showShippingPending
          className="border-t border-[var(--border-sand)] pt-4"
        />

        {infoNotes.length > 0 ? (
          <div className="checkout-review-notes">
            {infoNotes.map((note) => (
              <div key={note.key} className="checkout-review-note">
                <Info
                  size={15}
                  aria-hidden="true"
                  className="checkout-review-note-icon"
                />
                <p>{note.content}</p>
              </div>
            ))}
          </div>
        ) : null}

        <CheckoutWhatsappPreview
          messagePreview={quote.messagePreview}
          requiresCopy={quote.requiresCopy}
          handoffState={handoffState}
          copyStatus={copyStatus}
          previewTextareaRef={previewTextareaRef}
        />
      </div>
    </Dialog>
  );
}
