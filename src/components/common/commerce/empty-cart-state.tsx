import { ArrowRight, ShoppingBag } from 'lucide-react';

import { EmptyState } from '@/components/common/feedback/empty-state';
import { ActionLink } from '@/components/ui/action-link';
import { ROUTES } from '@/constants';
import { CART_COPY } from '@/constants/cart.constant';
import { withBranch } from '@/utils/branch-url';

interface EmptyCartStateProps {
  branchCode: string | null | undefined;
  title?: string;
  description?: string;
  ctaLabel?: string;
  className?: string;
}

export function EmptyCartState({
  branchCode,
  title = CART_COPY.EMPTY_TITLE,
  description = CART_COPY.EMPTY_BODY,
  ctaLabel = CART_COPY.CTA_BROWSE_MENU,
  className,
}: EmptyCartStateProps) {
  return (
    <EmptyState
      size="lg"
      headingAs="h1"
      icon={<ShoppingBag size={36} strokeWidth={1.65} aria-hidden="true" />}
      title={title}
      description={description}
      action={
        <ActionLink
          href={withBranch(ROUTES.MENU, branchCode)}
          variant="primary"
          prefetch={false}
        >
          {ctaLabel}
          <ArrowRight size={18} aria-hidden="true" />
        </ActionLink>
      }
      className={className}
    />
  );
}
