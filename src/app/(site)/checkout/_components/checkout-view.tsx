'use client';

import { ArrowLeft } from 'lucide-react';

import { BranchStatusPill } from '@/components/common/branch/branch-status-pill';
import { NoBranchAlert } from '@/components/common/branch/no-branch-alert';
import { EmptyCartState } from '@/components/common/commerce/empty-cart-state';
import { ErrorState } from '@/components/common/feedback/error-state';
import { BackLink } from '@/components/common/layout/back-link';
import { PageHeader } from '@/components/common/layout/page-header';
import { ActionLink } from '@/components/ui/action-link';
import { CART_COPY } from '@/constants/cart.constant';
import {
  CHECKOUT_COPY,
  CHECKOUT_WARNING_CODES,
} from '@/constants/checkout.constant';
import { ROUTES } from '@/constants/routes.constant';
import { useCheckoutFlow } from '@/hooks/use-checkout-flow';
import '@/styles/components/order-summary.css';
import '@/styles/features/checkout.css';
import { cn } from '@/utils';
import { withBranch } from '@/utils/branch-url';

import { SiteCheckoutSkeleton } from '../../_components/skeletons/site-checkout-skeleton';
import { CheckoutAlerts } from './checkout-alerts';
import { CheckoutConsultationCard } from './checkout-consultation-card';
import { CheckoutFormCard } from './checkout-form-card';
import { CheckoutQuoteReviewCard } from './checkout-quote-review-card';
import { CheckoutSidebarSummary } from './checkout-sidebar-summary';

interface CheckoutViewProps {
  className?: string;
}

export function CheckoutView({ className }: CheckoutViewProps) {
  const flow = useCheckoutFlow();

  if (flow.isInitialLoading) {
    return (
      <SiteCheckoutSkeleton
        label={CART_COPY.LOADING_RESTORE}
        className={className}
      />
    );
  }

  if (flow.isEmptyCart) {
    return (
      <main id="konten" className={cn('checkout-page', className)}>
        <div className="checkout-container">
          <EmptyCartState branchCode={flow.branchCode} />
        </div>
      </main>
    );
  }

  if (flow.isCartValidationError) {
    return (
      <main id="konten" className={cn('checkout-page', className)}>
        <div className="checkout-container">
          <ErrorState
            title="Gagal Memuat Ringkasan Keranjang"
            message={CART_COPY.ERROR_REVALIDATE}
            onRetry={() => void flow.refetchValidation()}
            retryLabel={CART_COPY.RETRY}
            className="my-8"
            actions={
              <ActionLink
                href={withBranch(ROUTES.CART, flow.branchCode)}
                variant="ghost"
                prefetch={false}
              >
                <ArrowLeft size={16} aria-hidden="true" />
                {CHECKOUT_COPY.CTA_BACK_TO_CART}
              </ActionLink>
            }
          />
        </div>
      </main>
    );
  }

  const hasPriceChangedWarning = Boolean(
    flow.reviewedQuote?.warnings.some(
      (w) => w.code === CHECKOUT_WARNING_CODES.PRICE_CHANGED,
    ),
  );

  return (
    <main id="konten" className={cn('checkout-page', className)}>
      <div className="checkout-container">
        <div className="checkout-header">
          <nav
            aria-label="Navigasi ke keranjang"
            className="checkout-header-nav"
          >
            <BackLink
              href={withBranch(ROUTES.CART, flow.branchCode)}
              label={CHECKOUT_COPY.CTA_BACK_TO_CART}
              prefetch={false}
            />
          </nav>
          <PageHeader
            titleClassName="cart-title"
            subtitleClassName="cart-subtitle"
            title={CHECKOUT_COPY.PAGE_TITLE}
            subtitle={CHECKOUT_COPY.PAGE_DESCRIPTION}
            aside={
              flow.selectedBranch ? (
                <BranchStatusPill
                  label={CART_COPY.BRANCH_LABEL}
                  branchName={flow.selectedBranch.name}
                />
              ) : null
            }
            alert={
              !flow.selectedBranch ? (
                <NoBranchAlert message={CART_COPY.NO_BRANCH_WARNING} />
              ) : null
            }
          />
        </div>

        {flow.isFulfillmentDisabled && flow.selectedBranch ? (
          <CheckoutConsultationCard
            branchName={flow.selectedBranch.name}
            branchCode={flow.branchCode}
            whatsappHref={flow.consultationWhatsappHref}
          />
        ) : (
          <div className="checkout-main-grid">
            <div className="checkout-primary-col">
              <CheckoutAlerts
                serverError={flow.serverError}
                hasBlockingConflicts={flow.hasBlockingConflicts}
                branchCode={flow.branchCode}
              />

              <CheckoutFormCard
                register={flow.register}
                errors={flow.errors}
                selectedMethod={flow.selectedMethod}
                allowDelivery={flow.allowDelivery}
                allowPickup={flow.allowPickup}
                todayIso={flow.todayIso}
                maxDateIso={flow.maxDateIso}
                branchCode={flow.branchCode}
                hasReviewedQuote={Boolean(flow.reviewedQuote)}
                isBusy={flow.isBusy}
                disabled={
                  flow.isBusy ||
                  !flow.selectedBranch ||
                  flow.hasBlockingConflicts
                }
                onSubmit={flow.onSubmitForm}
              />

              {flow.reviewedQuote && flow.isReviewModalOpen ? (
                <CheckoutQuoteReviewCard
                  open={flow.isReviewModalOpen}
                  onOpenChange={flow.setIsReviewModalOpen}
                  quote={flow.reviewedQuote}
                  hasPriceChangedWarning={hasPriceChangedWarning}
                  handoffState={flow.handoffState}
                  copyStatus={flow.copyStatus}
                  shippingBanner={flow.shippingBanner}
                  customerName={flow.watchedValues.customerName ?? ''}
                  method={flow.selectedMethod}
                  requestedDate={
                    flow.watchedValues.requestedDate ?? flow.todayIso
                  }
                  branchCode={flow.branchCode}
                  isBusy={flow.isBusy}
                  hasBlockingConflicts={flow.hasBlockingConflicts}
                  previewTextareaRef={flow.previewTextareaRef}
                  onProceedToWhatsApp={flow.handleProceedToWhatsApp}
                  onReopenWhatsApp={flow.handleReopenWhatsApp}
                  onCopyMessage={flow.handleCopyMessage}
                />
              ) : null}
            </div>

            <CheckoutSidebarSummary
              totalQuantity={flow.totalQuantity}
              validatedLines={flow.validatedLines}
              estimatedSubtotalIdr={flow.estimatedSubtotalIdr}
              totalDiscountIdr={flow.totalDiscountIdr}
              estimatedTotalIdr={flow.estimatedTotalIdr}
              branchCode={flow.branchCode}
            />
          </div>
        )}
      </div>
    </main>
  );
}
