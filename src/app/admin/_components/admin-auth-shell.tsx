import Image from 'next/image';
import type { ReactNode } from 'react';

import { BackLink } from '@/components/common/layout/back-link';
import { Card } from '@/components/ui/card';
import { APP } from '@/constants';
import { cn } from '@/utils';

interface AdminAuthShellProps {
  backHref: string;
  backLabel: string;
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}

export function AdminAuthShell({
  backHref,
  backLabel,
  title,
  subtitle,
  children,
  footer,
  className,
}: AdminAuthShellProps) {
  return (
    <section className={cn('admin-auth-page', className)}>
      <div className="admin-auth-topbar">
        <BackLink
          href={backHref}
          label={backLabel}
          className="admin-auth-back-link"
        />
      </div>

      <div className="admin-auth-center">
        <div className="admin-auth-container">
          <Card className="admin-auth-card" tone="surface">
            <header className="admin-auth-header">
              <Image
                src="/images/logo.png"
                alt={APP.NAME}
                width={64}
                height={82}
                priority
                className="admin-auth-logo"
              />
              <div className="admin-auth-heading-group">
                <h1 className="admin-auth-title">{title}</h1>
                {subtitle ? (
                  <p className="admin-auth-subtitle">{subtitle}</p>
                ) : null}
              </div>
            </header>

            {children}
            {footer ?? null}
          </Card>
        </div>
      </div>
    </section>
  );
}
