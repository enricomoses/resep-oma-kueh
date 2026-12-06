'use client';

import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import type { UseFormRegisterReturn } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import { CHECKOUT_COPY } from '@/constants/checkout.constant';
import { ROUTES } from '@/constants/routes.constant';
import { cn } from '@/utils';
import { withBranch } from '@/utils/branch-url';

interface CheckoutConsentFooterProps {
  consentRegistration: UseFormRegisterReturn<'acknowledgedManualConfirmation'>;
  consentError?: string;
  branchCode: string | null | undefined;
  hasReviewedQuote: boolean;
  isBusy: boolean;
  disabled: boolean;
  className?: string;
}

export function CheckoutConsentFooter({
  consentRegistration,
  consentError,
  branchCode,
  hasReviewedQuote,
  isBusy,
  disabled,
  className,
}: CheckoutConsentFooterProps) {
  return (
    <div className={cn('checkout-form-footer', className)}>
      <div className="checkout-consent-block">
        <input
          id="checkout-consent"
          type="checkbox"
          className="checkout-consent-checkbox"
          aria-invalid={consentError ? true : undefined}
          aria-describedby={
            consentError ? 'checkout-consent-error' : 'checkout-consent-policy'
          }
          {...consentRegistration}
        />
        <div className="checkout-consent-copy">
          <label htmlFor="checkout-consent" className="checkout-consent-label">
            <span>{CHECKOUT_COPY.CONSENT_LABEL}</span>
            <span className="ui-field-required" aria-hidden="true">
              *
            </span>
          </label>
          <p id="checkout-consent-policy" className="checkout-consent-policy">
            {CHECKOUT_COPY.CONSENT_POLICY_NOTE_PREFIX}
            <Link
              href={withBranch(ROUTES.PRIVACY, branchCode)}
              className="ui-link"
            >
              {CHECKOUT_COPY.CONSENT_PRIVACY_LINK}
            </Link>{' '}
            dan{' '}
            <Link
              href={withBranch(ROUTES.ORDERING_POLICY, branchCode)}
              className="ui-link"
            >
              {CHECKOUT_COPY.CONSENT_ORDERING_LINK}
            </Link>
            .
          </p>
          {consentError ? (
            <p
              id="checkout-consent-error"
              className="ui-field-error"
              role="alert"
            >
              {consentError}
            </p>
          ) : null}
        </div>
      </div>

      <div className="checkout-form-actions">
        <Button
          type="submit"
          variant={hasReviewedQuote ? 'secondary' : 'primary'}
          loading={isBusy && !hasReviewedQuote}
          loadingLabel={CHECKOUT_COPY.CTA_PREPARING_QUOTE}
          disabled={disabled}
          className="w-full justify-center sm:w-auto"
        >
          {CHECKOUT_COPY.CTA_PREPARE_QUOTE}
          <ArrowRight size={18} aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}
