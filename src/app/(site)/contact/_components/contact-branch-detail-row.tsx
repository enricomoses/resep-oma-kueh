import type { ReactNode } from 'react';

import { cn } from '@/utils';

interface ContactBranchDetailRowProps {
  icon: ReactNode;
  label: string;
  muted?: boolean;
  children: ReactNode;
  className?: string;
}

export function ContactBranchDetailRow({
  icon,
  label,
  muted = false,
  children,
  className,
}: ContactBranchDetailRowProps) {
  return (
    <div className={cn('content-branch-detail-row', className)}>
      <span className="content-branch-detail-icon" aria-hidden="true">
        {icon}
      </span>
      <div className="content-branch-detail-body">
        <dt className="content-branch-detail-label">{label}</dt>
        <dd className={cn('content-branch-detail-value', muted && 'is-muted')}>
          {children}
        </dd>
      </div>
    </div>
  );
}
