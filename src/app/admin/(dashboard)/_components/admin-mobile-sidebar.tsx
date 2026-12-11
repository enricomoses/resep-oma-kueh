'use client';

import Image from 'next/image';

import { Drawer } from '@/components/ui/drawer';
import { ADMIN_CATALOG_COPY } from '@/constants/admin-catalog.constant';
import type { AdminSessionProfile } from '@/types/auth';
import { cn } from '@/utils';

import { AdminIdentityBadges } from './admin-identity-badges';
import { AdminSidebarNav } from './admin-sidebar-nav';

interface AdminMobileSidebarProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  profile: AdminSessionProfile;
  roleLabel: string;
  branchScope: string;
  pathname: string;
  className?: string;
}

/** Off-canvas left slide-over navigation drawer for mobile and tablet admin viewports. */
export function AdminMobileSidebar({
  open,
  onOpenChange,
  profile,
  roleLabel,
  branchScope,
  pathname,
  className,
}: AdminMobileSidebarProps) {
  return (
    <Drawer
      open={open}
      onOpenChange={onOpenChange}
      side="left"
      title={ADMIN_CATALOG_COPY.SHELL.BRAND_TITLE}
      description={ADMIN_CATALOG_COPY.SHELL.BRAND_SUBTITLE}
      headerLeading={
        <span className="admin-sidebar-brand-mark" aria-hidden="true">
          <Image
            src="/images/oma.png"
            alt=""
            width={36}
            height={36}
            className="admin-sidebar-brand-image"
          />
        </span>
      }
      footer={
        <AdminIdentityBadges
          displayName={profile.displayName}
          email={profile.email}
          role={profile.role}
          roleLabel={roleLabel}
          branchScope={branchScope}
          showEmail
        />
      }
      className={cn('admin-mobile-drawer', className)}
    >
      <div className="admin-mobile-drawer-nav">
        <p className="admin-sidebar-section-label">
          {ADMIN_CATALOG_COPY.SHELL.NAV_SECTION_LABEL}
        </p>
        <AdminSidebarNav
          role={profile.role}
          pathname={pathname}
          onNavigate={() => onOpenChange(false)}
        />
      </div>
    </Drawer>
  );
}
