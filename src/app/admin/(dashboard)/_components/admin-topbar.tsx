'use client';

import { LogOut, Menu, Store } from 'lucide-react';

import { ActionLink } from '@/components/ui/action-link';
import { Button } from '@/components/ui/button';
import { ADMIN_CATALOG_COPY } from '@/constants/admin-catalog.constant';
import { AUTH_COPY } from '@/constants/auth.constant';
import { ROUTES } from '@/constants/routes.constant';
import { cn } from '@/utils';

interface AdminTopbarProps {
  displayName: string;
  roleLabel: string;
  branchScope: string;
  mobileNavOpen: boolean;
  isLoggingOut: boolean;
  onOpenMobileNav: () => void;
  onLogout: () => void;
  className?: string;
}

export function AdminTopbar({
  displayName,
  roleLabel,
  branchScope,
  mobileNavOpen,
  isLoggingOut,
  onOpenMobileNav,
  onLogout,
  className,
}: AdminTopbarProps) {
  return (
    <header className={cn('admin-topbar', className)}>
      <div className="admin-topbar-left">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          className="admin-mobile-menu-btn"
          aria-label={ADMIN_CATALOG_COPY.SHELL.OPEN_NAV}
          aria-expanded={mobileNavOpen}
          onClick={onOpenMobileNav}
        >
          <Menu size={18} aria-hidden="true" />
          <span>Menu</span>
        </Button>
        <div className="admin-topbar-title-wrap">
          <h1 className="admin-topbar-heading">{AUTH_COPY.SHELL.HEADING}</h1>
          <p className="admin-topbar-meta">
            {displayName} · {roleLabel} · {branchScope}
          </p>
        </div>
      </div>

      <div className="admin-shell-header-actions">
        <ActionLink href={ROUTES.HOME} variant="secondary" size="sm">
          <Store size={16} aria-hidden="true" />
          {AUTH_COPY.SHELL.BACK_TO_STOREFRONT}
        </ActionLink>
        <Button
          type="button"
          variant="primary"
          size="sm"
          loading={isLoggingOut}
          loadingLabel={AUTH_COPY.SHELL.LOGGING_OUT}
          onClick={onLogout}
        >
          <LogOut size={16} aria-hidden="true" />
          {AUTH_COPY.SHELL.LOGOUT_BUTTON}
        </Button>
      </div>
    </header>
  );
}
