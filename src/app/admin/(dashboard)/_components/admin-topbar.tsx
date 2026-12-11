'use client';

import {
  ChevronRight,
  LoaderCircle,
  LogOut,
  PanelLeft,
  Store,
} from 'lucide-react';

import { ActionLink } from '@/components/ui/action-link';
import { Button } from '@/components/ui/button';
import {
  ADMIN_CATALOG_COPY,
  ADMIN_NAV_ITEMS,
} from '@/constants/admin-catalog.constant';
import { AUTH_COPY } from '@/constants/auth.constant';
import { ROUTES } from '@/constants/routes.constant';
import { cn } from '@/utils';

function resolveActiveSectionLabel(pathname: string): string {
  const matched = ADMIN_NAV_ITEMS.find((item) => {
    if (!item.href) return false;
    return item.href === ROUTES.ADMIN
      ? pathname === ROUTES.ADMIN
      : pathname.startsWith(item.href);
  });
  return matched?.label ?? 'Ringkasan';
}

interface AdminTopbarProps {
  pathname: string;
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
  pathname,
  displayName,
  roleLabel,
  branchScope,
  mobileNavOpen,
  isLoggingOut,
  onOpenMobileNav,
  onLogout,
  className,
}: AdminTopbarProps) {
  const activeSectionLabel = resolveActiveSectionLabel(pathname);

  return (
    <header className={cn('admin-topbar', className)}>
      <div className="admin-topbar-left">
        <button
          type="button"
          className="admin-mobile-menu-btn"
          aria-label={ADMIN_CATALOG_COPY.SHELL.OPEN_NAV}
          aria-expanded={mobileNavOpen}
          title={ADMIN_CATALOG_COPY.SHELL.OPEN_NAV}
          onClick={onOpenMobileNav}
        >
          <PanelLeft size={18} aria-hidden="true" />
        </button>

        <span className="admin-topbar-divider" aria-hidden="true" />

        <div className="admin-topbar-title-wrap">
          <h1 className="admin-topbar-heading">
            <span className="admin-topbar-heading-mobile">
              <span className="admin-topbar-crumb-root">Admin</span>
              <ChevronRight
                size={14}
                className="admin-topbar-crumb-sep"
                aria-hidden="true"
              />
              <span className="admin-topbar-crumb-current">
                {activeSectionLabel}
              </span>
            </span>
            <span className="admin-topbar-heading-desktop">
              {AUTH_COPY.SHELL.HEADING}
            </span>
          </h1>
          <p className="admin-topbar-meta">
            {displayName} · {roleLabel} · {branchScope}
          </p>
        </div>
      </div>

      <div className="admin-shell-header-actions">
        <ActionLink
          href={ROUTES.HOME}
          variant="secondary"
          size="sm"
          className="admin-topbar-action admin-topbar-action--store"
          aria-label={AUTH_COPY.SHELL.BACK_TO_STOREFRONT}
          title={AUTH_COPY.SHELL.BACK_TO_STOREFRONT}
        >
          <Store size={17} aria-hidden="true" />
          <span className="admin-topbar-action-label">
            {AUTH_COPY.SHELL.BACK_TO_STOREFRONT}
          </span>
        </ActionLink>
        <Button
          type="button"
          variant="primary"
          size="sm"
          className="admin-topbar-action admin-topbar-action--logout"
          disabled={isLoggingOut}
          aria-busy={isLoggingOut || undefined}
          aria-label={
            isLoggingOut
              ? AUTH_COPY.SHELL.LOGGING_OUT
              : AUTH_COPY.SHELL.LOGOUT_BUTTON
          }
          title={AUTH_COPY.SHELL.LOGOUT_BUTTON}
          onClick={onLogout}
        >
          {isLoggingOut ? (
            <LoaderCircle
              size={17}
              className="admin-topbar-spin"
              aria-hidden="true"
            />
          ) : (
            <LogOut size={17} aria-hidden="true" />
          )}
          <span className="admin-topbar-action-label">
            {isLoggingOut
              ? AUTH_COPY.SHELL.LOGGING_OUT
              : AUTH_COPY.SHELL.LOGOUT_BUTTON}
          </span>
        </Button>
      </div>
    </header>
  );
}
