'use client';

import { Feedback } from '@/components/ui/feedback';
import { ADMIN_CATALOG_COPY } from '@/constants/admin-catalog.constant';
import { useAdminOverview } from '@/hooks/queries/use-admin-catalog';
import { ApiClientError } from '@/lib/errors';
import '@/styles/features/admin-overview.css';
import type { AdminOverviewResponse } from '@/types/admin-catalog';
import type { AdminSessionProfile } from '@/types/auth';
import { cn } from '@/utils';

import { AdminHeaderActions } from './admin-header-actions';
import { AdminOverviewStatsGrid } from './admin-overview-stats-grid';
import { AdminQuickActionsCard } from './admin-quick-actions-card';
import { AdminSectionHeader } from './admin-section-header';

interface AdminOverviewViewProps {
  profile: AdminSessionProfile;
  initialOverview: AdminOverviewResponse;
  className?: string;
}

export function AdminOverviewView({
  profile,
  initialOverview,
  className,
}: AdminOverviewViewProps) {
  const overviewQuery = useAdminOverview(profile, initialOverview);
  const overview = overviewQuery.data ?? initialOverview;

  const isOwner = overview.role === 'owner' && overview.ownerCounts !== null;
  const hasCounts = Boolean(overview.ownerCounts || overview.staffCounts);

  const errorMessage =
    overviewQuery.error instanceof ApiClientError
      ? overviewQuery.error.message
      : overviewQuery.error
        ? ADMIN_CATALOG_COPY.OVERVIEW.ERROR_LOAD
        : null;

  return (
    <section className={cn('admin-section admin-overview-section', className)}>
      <AdminSectionHeader
        title={ADMIN_CATALOG_COPY.OVERVIEW.TITLE}
        description={
          isOwner
            ? ADMIN_CATALOG_COPY.OVERVIEW.SUBTITLE_OWNER
            : ADMIN_CATALOG_COPY.OVERVIEW.SUBTITLE_STAFF
        }
        actions={
          <AdminHeaderActions
            onRefresh={() => {
              void overviewQuery.refetch();
            }}
            refreshLabel={ADMIN_CATALOG_COPY.OVERVIEW.REFRESH}
            isRefreshing={overviewQuery.isFetching}
          />
        }
      />

      {errorMessage ? (
        <Feedback tone="error" title={errorMessage} announce />
      ) : null}

      {hasCounts ? (
        <>
          <AdminOverviewStatsGrid overview={overview} />
          <AdminQuickActionsCard isOwner={isOwner} />
        </>
      ) : null}
    </section>
  );
}
