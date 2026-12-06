'use client';

import { AdminHeaderActions } from '@/app/admin/(dashboard)/_components/admin-header-actions';
import { AdminSectionHeader } from '@/app/admin/(dashboard)/_components/admin-section-header';
import { Feedback } from '@/components/ui/feedback';
import { ADMIN_CATALOG_COPY } from '@/constants/admin-catalog.constant';
import { useAdminLocationsManager } from '@/hooks/use-admin-locations-manager';
import type { AdminBranchesResponse } from '@/types/admin-catalog';
import '@/styles/features/admin-locations.css';
import type { AdminSessionProfile } from '@/types/auth';
import { cn } from '@/utils';

import { AdminBranchHoursEditor } from './admin-branch-hours-editor';
import { AdminBranchProfileForm } from './admin-branch-profile-form';
import { AdminBranchReadinessCard } from './admin-branch-readiness-card';
import { AdminBranchTabBar } from './admin-branch-tab-bar';

interface AdminLocationsViewProps {
  profile: AdminSessionProfile;
  initialData: AdminBranchesResponse;
  className?: string;
}

/** Branch profile and operating-hours management view. */
export function AdminLocationsView({
  profile,
  initialData,
  className,
}: AdminLocationsViewProps) {
  const {
    branches,
    approvedContacts,
    selectedBranch,
    isRefreshing,
    loadErrorMessage,
    profileServerError,
    profileFieldErrors,
    hoursServerError,
    isSavingProfile,
    isSavingHours,
    handleSelectBranch,
    handleRefresh,
    handleSaveBranch,
    handleSaveHours,
  } = useAdminLocationsManager({ profile, initialData });

  return (
    <section className={cn('admin-section admin-loc-section', className)}>
      <AdminSectionHeader
        title={ADMIN_CATALOG_COPY.LOCATIONS.TITLE}
        description={ADMIN_CATALOG_COPY.LOCATIONS.SUBTITLE}
        actions={
          <AdminHeaderActions
            onRefresh={() => void handleRefresh()}
            refreshLabel="Muat Ulang"
            isRefreshing={isRefreshing}
          />
        }
      />

      <AdminBranchReadinessCard
        branches={branches}
        bintaroAddressResolved={approvedContacts.bintaroAddressResolved}
      />

      {loadErrorMessage ? (
        <Feedback tone="error" title={loadErrorMessage} announce />
      ) : null}

      <AdminBranchTabBar
        branches={branches}
        selectedBranchId={selectedBranch?.id ?? null}
        onSelectBranch={handleSelectBranch}
      />

      {selectedBranch ? (
        <div className="admin-locations-stack">
          <AdminBranchProfileForm
            key={`profile-${selectedBranch.id}-${selectedBranch.updatedAt}`}
            branch={selectedBranch}
            isPending={isSavingProfile}
            serverError={profileServerError}
            serverFieldErrors={profileFieldErrors}
            onSave={handleSaveBranch}
          />
          <AdminBranchHoursEditor
            key={`hours-${selectedBranch.id}-${selectedBranch.updatedAt}`}
            branch={selectedBranch}
            isPending={isSavingHours}
            serverError={hoursServerError}
            onSaveHours={handleSaveHours}
          />
        </div>
      ) : null}
    </section>
  );
}
