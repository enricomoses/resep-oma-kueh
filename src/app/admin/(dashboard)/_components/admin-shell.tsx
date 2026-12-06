'use client';

import { usePathname, useRouter } from 'next/navigation';
import type { ReactNode } from 'react';
import { useState, useSyncExternalStore } from 'react';

import { Drawer } from '@/components/ui/drawer';
import { ADMIN_CATALOG_COPY } from '@/constants/admin-catalog.constant';
import { AUTH_COPY } from '@/constants/auth.constant';
import { ROUTES } from '@/constants/routes.constant';
import {
  useAdminLogout,
  useAdminSession,
} from '@/hooks/queries/use-admin-auth';
import { ApiClientError } from '@/lib/errors';
import { notifyError, notifySuccess } from '@/lib/toast';
import type { AdminSessionProfile } from '@/types/auth';
import { cn } from '@/utils';

import { AdminDesktopSidebar } from './admin-desktop-sidebar';
import { AdminIdentityBadges } from './admin-identity-badges';
import { AdminSidebarNav } from './admin-sidebar-nav';
import { AdminTopbar } from './admin-topbar';

const SIDEBAR_STORAGE_KEY = 'rok-admin-sidebar-collapsed';
let fallbackSidebarCollapsed = false;
const sidebarCollapsedListeners = new Set<() => void>();

function subscribeSidebarCollapsed(listener: () => void) {
  sidebarCollapsedListeners.add(listener);
  const handleStorage = (event: StorageEvent) => {
    if (event.key === SIDEBAR_STORAGE_KEY) {
      listener();
    }
  };
  window.addEventListener('storage', handleStorage);
  return () => {
    sidebarCollapsedListeners.delete(listener);
    window.removeEventListener('storage', handleStorage);
  };
}

function getSidebarCollapsedSnapshot(): boolean {
  try {
    return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true';
  } catch {
    return fallbackSidebarCollapsed;
  }
}

function getSidebarCollapsedServerSnapshot(): boolean {
  return false;
}

function writeSidebarCollapsed(next: boolean) {
  fallbackSidebarCollapsed = next;
  try {
    window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
  } catch {
    // Ignore storage access errors in restricted browser contexts.
  }
  sidebarCollapsedListeners.forEach((listener) => listener());
}

interface AdminShellProps {
  initialProfile: AdminSessionProfile;
  children?: ReactNode;
  className?: string;
}

/** Fixed collapsible admin workspace shell with role-scoped navigation and profile card. */
export function AdminShell({
  initialProfile,
  children,
  className,
}: AdminShellProps) {
  const router = useRouter();
  const pathname = usePathname() ?? ROUTES.ADMIN;
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const sidebarCollapsed = useSyncExternalStore(
    subscribeSidebarCollapsed,
    getSidebarCollapsedSnapshot,
    getSidebarCollapsedServerSnapshot,
  );
  const [signedOut, setSignedOut] = useState(false);

  const sessionQuery = useAdminSession(signedOut ? null : initialProfile);
  const logoutMutation = useAdminLogout();

  const activeProfile = sessionQuery.data ?? initialProfile;

  function handleToggleSidebar() {
    writeSidebarCollapsed(!sidebarCollapsed);
  }

  const roleLabel =
    activeProfile.role === 'owner'
      ? AUTH_COPY.SHELL.ROLE_OWNER
      : AUTH_COPY.SHELL.ROLE_BRANCH_ADMIN;
  const branchScope =
    activeProfile.role === 'owner'
      ? AUTH_COPY.SHELL.BRANCH_ALL
      : `${activeProfile.branchName ?? 'Cabang Terkait'} (${activeProfile.branchCode ?? '-'})`;

  async function handleLogout() {
    setSignedOut(true);
    try {
      await logoutMutation.mutateAsync();
      notifySuccess('Berhasil keluar dari sesi admin.', {
        toastId: 'admin-logout',
      });
      router.replace(ROUTES.ADMIN_LOGIN);
      router.refresh();
    } catch (err) {
      setSignedOut(false);
      const message =
        err instanceof ApiClientError
          ? err.message
          : AUTH_COPY.ERROR_INVALID_REQUEST;
      notifyError(message, { toastId: 'admin-logout-error' });
    }
  }

  return (
    <div
      className={cn(
        'admin-workspace',
        sidebarCollapsed && 'admin-workspace--collapsed',
        className,
      )}
    >
      <AdminDesktopSidebar
        profile={activeProfile}
        roleLabel={roleLabel}
        branchScope={branchScope}
        pathname={pathname}
        collapsed={sidebarCollapsed}
        onToggle={handleToggleSidebar}
      />

      <div className="admin-workspace-body">
        <AdminTopbar
          displayName={activeProfile.displayName}
          roleLabel={roleLabel}
          branchScope={branchScope}
          mobileNavOpen={mobileNavOpen}
          isLoggingOut={logoutMutation.isPending}
          onOpenMobileNav={() => setMobileNavOpen(true)}
          onLogout={handleLogout}
        />

        <main className="admin-shell-main">{children}</main>
      </div>

      <Drawer
        open={mobileNavOpen}
        onOpenChange={setMobileNavOpen}
        title={ADMIN_CATALOG_COPY.SHELL.NAV_LABEL}
        description={branchScope}
      >
        <div className="admin-drawer-content">
          <AdminIdentityBadges
            displayName={activeProfile.displayName}
            email={activeProfile.email}
            role={activeProfile.role}
            roleLabel={roleLabel}
            branchScope={branchScope}
            showEmail
          />
          <AdminSidebarNav
            role={activeProfile.role}
            pathname={pathname}
            onNavigate={() => setMobileNavOpen(false)}
          />
        </div>
      </Drawer>
    </div>
  );
}
