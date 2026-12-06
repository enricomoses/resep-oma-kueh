import { MessageCircle } from 'lucide-react';

import { ActionLink } from '@/components/ui/action-link';
import { buttonStyles } from '@/components/ui/button';
import { CLASSES_COPY } from '@/constants/classes.constant';
import { ROUTES } from '@/constants/routes.constant';
import type { PublicBranch } from '@/types/branch';
import { cn } from '@/utils';
import { withBranch } from '@/utils/branch-url';
import { buildAskNextClassWhatsAppUrl } from '@/utils/classes';

interface AskNextClassLinkProps {
  contactBranch: PublicBranch | null;
  branchCode: string | null;
  programTitle?: string;
  appearance?: 'button' | 'inline';
  allowContactFallback?: boolean;
  className?: string;
}

export function AskNextClassLink({
  contactBranch,
  branchCode,
  programTitle,
  appearance = 'button',
  allowContactFallback = true,
  className,
}: AskNextClassLinkProps) {
  if (contactBranch) {
    return (
      <a
        href={buildAskNextClassWhatsAppUrl(
          contactBranch.whatsappNumber,
          contactBranch.name,
          programTitle,
        )}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(
          appearance === 'inline'
            ? 'baking-class-wa-link'
            : buttonStyles('primary', 'md'),
          className,
        )}
      >
        <MessageCircle
          size={appearance === 'inline' ? 14 : 16}
          aria-hidden="true"
        />
        <span>{CLASSES_COPY.ASK_NEXT_CLASS_CTA}</span>
      </a>
    );
  }

  if (!allowContactFallback) {
    return null;
  }

  return (
    <ActionLink
      href={withBranch(ROUTES.CONTACT, branchCode)}
      variant="primary"
      prefetch={false}
      className={className}
    >
      {CLASSES_COPY.ASK_NEXT_CLASS_CTA}
    </ActionLink>
  );
}
