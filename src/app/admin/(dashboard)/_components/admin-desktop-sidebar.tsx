'use client';

import { PanelLeft } from 'lucide-react';
import Image from 'next/image';

import { ADMIN_CATALOG_COPY } from '@/constants/admin-catalog.constant';
import type { AdminSessionProfile } from '@/types/auth';
import { cn } from '@/utils';

import { AdminIdentityBadges } from './admin-identity-badges';
import { AdminSidebarNav } from './admin-sidebar-nav';

interface AdminDesktopSidebarProps {
  profile: AdminSessionProfile;
  roleLabel: string;
  branchScope: string;
  pathname: string;
  collapsed: boolean;
  onToggle: () => void;
  className?: string;
}

export function AdminDesktopSidebar({
  profile,
  roleLabel,
  branchScope,
  pathname,
  collapsed,
  onToggle,
  className,
}: AdminDesktopSidebarProps) {
  const toggleLabel = collapsed
    ? ADMIN_CATALOG_COPY.SHELL.EXPAND_SIDEBAR
    : ADMIN_CATALOG_COPY.SHELL.COLLAPSE_SIDEBAR;

  return (
    <aside
      className={cn(
        'admin-sidebar',
        collapsed && 'admin-sidebar--collapsed',
        className,
      )}
      aria-label="Sidebar admin"
    >
      <div
        className={cn(
          'admin-sidebar-header',
          collapsed && 'admin-sidebar-header--collapsed',
        )}
      >
        <div
          className={cn(
            'admin-sidebar-brand',
            collapsed && 'admin-sidebar-brand--collapsed',
          )}
        >
          <span className="admin-sidebar-brand-mark" aria-hidden="true">
            <Image
              src="/images/oma.png"
              alt=""
              width={36}
              height={36}
              className="admin-sidebar-brand-image"
            />
          </span>
          {!collapsed ? (
            <div className="admin-sidebar-brand-text">
              <p className="admin-sidebar-brand-title">
                {ADMIN_CATALOG_COPY.SHELL.BRAND_TITLE}
              </p>
              <p className="admin-sidebar-brand-sub">
                {ADMIN_CATALOG_COPY.SHELL.BRAND_SUBTITLE}
              </p>
            </div>
          ) : null}
        </div>

        <button
          type="button"
          className="admin-sidebar-toggle"
          aria-label={toggleLabel}
          aria-expanded={!collapsed}
          title={toggleLabel}
          onClick={onToggle}
        >
          <PanelLeft size={18} aria-hidden="true" />
        </button>
      </div>

      <div className="admin-sidebar-nav-scroll">
        {!collapsed ? (
          <p className="admin-sidebar-section-label">
            {ADMIN_CATALOG_COPY.SHELL.NAV_SECTION_LABEL}
          </p>
        ) : null}
        <AdminSidebarNav
          role={profile.role}
          pathname={pathname}
          collapsed={collapsed}
        />
      </div>

      <div className="admin-sidebar-footer">
        <AdminIdentityBadges
          displayName={profile.displayName}
          email={profile.email}
          role={profile.role}
          roleLabel={roleLabel}
          branchScope={branchScope}
          showEmail
          collapsed={collapsed}
        />
      </div>
    </aside>
  );
}
