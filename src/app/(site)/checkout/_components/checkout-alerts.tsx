'use client';

import { ArrowLeft } from 'lucide-react';

import { ActionLink } from '@/components/ui/action-link';
import { Feedback } from '@/components/ui/feedback';
import { CART_COPY } from '@/constants/cart.constant';
import { CHECKOUT_COPY } from '@/constants/checkout.constant';
import { ROUTES } from '@/constants/routes.constant';
import { cn } from '@/utils';
import { withBranch } from '@/utils/branch-url';

interface CheckoutAlertsProps {
  serverError: {
    title: string;
    message: string;
    fieldList: readonly string[];
  } | null;
  hasBlockingConflicts: boolean;
  branchCode: string | null | undefined;
  className?: string;
}

export function CheckoutAlerts({
  serverError,
  hasBlockingConflicts,
  branchCode,
  className,
}: CheckoutAlertsProps) {
  if (!serverError && !hasBlockingConflicts) {
    return null;
  }

  return (
    <div className={cn(className)}>
      {serverError ? (
        <Feedback
          tone="error"
          title={serverError.title}
          announce
          className="mb-6"
        >
          <p className="mt-1 text-sm">{serverError.message}</p>
          {serverError.fieldList.length > 0 ? (
            <ul className="mt-2 list-inside list-disc space-y-1 text-xs">
              {serverError.fieldList.map((msg, idx) => (
                <li key={`server-err-${idx}`}>{msg}</li>
              ))}
            </ul>
          ) : null}
        </Feedback>
      ) : null}

      {hasBlockingConflicts ? (
        <Feedback
          tone="error"
          title={CART_COPY.CTA_CHECKOUT_DISABLED_CONFLICTS}
          announce
          className="mb-6"
        >
          <p className="mt-1 text-sm">
            Terdapat produk di keranjang yang sedang habis atau tidak tersedia
            di cabang terpilih. Silakan kembali ke keranjang untuk menyesuaikan
            item pesanan Anda.
          </p>
          <div className="mt-3">
            <ActionLink
              href={withBranch(ROUTES.CART, branchCode)}
              variant="secondary"
              size="sm"
              prefetch={false}
            >
              <ArrowLeft size={16} aria-hidden="true" />
              {CHECKOUT_COPY.CTA_BACK_TO_CART}
            </ActionLink>
          </div>
        </Feedback>
      ) : null}
    </div>
  );
}
