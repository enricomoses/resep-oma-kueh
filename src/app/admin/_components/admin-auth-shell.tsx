import { ArrowLeft } from 'lucide-react';
import type { ReactNode } from 'react';

import { ActionLink } from '@/components/ui/action-link';
import { Card } from '@/components/ui/card';
import { cn } from '@/utils';

interface AdminAuthShellProps {
  backHref: string;
  backLabel: string;
  icon: ReactNode;
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}

export function AdminAuthShell({
  backHref,
  backLabel,
  icon,
  title,
  subtitle,
  children,
  footer,
  className,
}: AdminAuthShellProps) {
  return (
    <section className={cn('admin-auth-page', className)}>
      <div className="content-container admin-auth-container">
        <div className="admin-auth-top-link">
          <ActionLink href={backHref} variant="text">
            <ArrowLeft size={16} aria-hidden="true" />
            {backLabel}
          </ActionLink>
        </div>

        <Card className="admin-auth-card" tone="surface">
          <header className="admin-auth-header">
            <span className="admin-auth-icon" aria-hidden="true">
              {icon}
            </span>
            <div>
              <h1 className="admin-auth-title">{title}</h1>
              <p className="admin-auth-subtitle">{subtitle}</p>
            </div>
          </header>

          {children}
          {footer ?? null}
        </Card>
      </div>
    </section>
  );
}
