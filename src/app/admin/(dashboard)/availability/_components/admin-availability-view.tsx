'use client';

import { PackageSearch } from 'lucide-react';

import { AdminHeaderActions } from '@/app/admin/(dashboard)/_components/admin-header-actions';
import { AdminSectionHeader } from '@/app/admin/(dashboard)/_components/admin-section-header';
import { EmptyState } from '@/components/common/feedback/empty-state';
import { Feedback } from '@/components/ui/feedback';
import { Pagination } from '@/components/ui/pagination';
import { ADMIN_CATALOG_COPY } from '@/constants/admin-catalog.constant';
import { ADMIN_PAGINATION_PAGE_SIZES } from '@/constants/pagination.constant';
import { useAdminAvailabilityManager } from '@/hooks/use-admin-availability-manager';
import type { AdminAvailabilityListResponse } from '@/types/admin-catalog';
import '@/styles/features/admin-availability.css';
import type { AdminSessionProfile } from '@/types/auth';
import { cn } from '@/utils';

import { AdminAvailabilityBulkCard } from './admin-availability-bulk-card';
import { AdminAvailabilityFilters } from './admin-availability-filters';
import { AdminAvailabilityTable } from './admin-availability-table';

interface AdminAvailabilityViewProps {
  profile: AdminSessionProfile;
  initialData: AdminAvailabilityListResponse;
  className?: string;
}

/** Thin composition view for branch SKU availability filtering, single-row save, and bulk updates. */
export function AdminAvailabilityView({
  profile,
  initialData,
  className,
}: AdminAvailabilityViewProps) {
  const {
    isOwner,
    items,
    branches,
    pagination,
    isFetching,
    queryErrorMessage,
    refetch,
    branchIdFilter,
    searchInput,
    listedFilter,
    statusFilter,
    selectedKeys,
    selectedCount,
    bulkListed,
    setBulkListed,
    bulkStatus,
    setBulkStatus,
    bulkStockText,
    setBulkStockText,
    bulkResult,
    bulkError,
    isBulkSubmitting,
    updatePage,
    updatePageSize,
    updateSearch,
    updateBranchFilter,
    updateListedFilter,
    updateStatusFilter,
    toggleAllOnPage,
    toggleSelectedKey,
    handleSaveRow,
    handleBulkSubmit,
  } = useAdminAvailabilityManager({
    profile,
    initialData,
  });

  return (
    <section className={cn('admin-section admin-avail-section', className)}>
      <AdminSectionHeader
        title={ADMIN_CATALOG_COPY.AVAILABILITY.TITLE}
        description={ADMIN_CATALOG_COPY.AVAILABILITY.SUBTITLE}
        actions={
          <AdminHeaderActions
            onRefresh={() => void refetch()}
            refreshLabel="Muat Ulang"
            isRefreshing={isFetching}
          />
        }
      />

      {!isOwner ? (
        <Feedback
          tone="info"
          title={ADMIN_CATALOG_COPY.AVAILABILITY.STAFF_SCOPE_NOTE}
        />
      ) : null}

      <p className="admin-avail-hint">
        {ADMIN_CATALOG_COPY.AVAILABILITY.NULL_STOCK_HINT}
      </p>

      <AdminAvailabilityFilters
        isOwner={isOwner}
        branches={branches}
        fallbackBranchName={profile.branchName}
        searchInput={searchInput}
        branchIdFilter={branchIdFilter}
        listedFilter={listedFilter}
        statusFilter={statusFilter}
        onSearchChange={updateSearch}
        onBranchChange={updateBranchFilter}
        onListedChange={updateListedFilter}
        onStatusChange={updateStatusFilter}
      />

      <AdminAvailabilityBulkCard
        totalItemsCount={items.length}
        selectedCount={selectedCount}
        bulkListed={bulkListed}
        bulkStatus={bulkStatus}
        bulkStockText={bulkStockText}
        bulkError={bulkError}
        bulkResult={bulkResult}
        isSubmitting={isBulkSubmitting}
        onToggleAllPage={toggleAllOnPage}
        onBulkListedChange={setBulkListed}
        onBulkStatusChange={setBulkStatus}
        onBulkStockChange={setBulkStockText}
        onApplyBulk={() => void handleBulkSubmit()}
      />

      {queryErrorMessage ? (
        <Feedback tone="error" title={queryErrorMessage} announce />
      ) : null}

      {items.length === 0 ? (
        <EmptyState
          tone="cream"
          icon={
            <PackageSearch size={24} strokeWidth={1.65} aria-hidden="true" />
          }
          title="Tidak ada penawaran SKU yang cocok dengan filter cabang saat ini."
        />
      ) : (
        <>
          <AdminAvailabilityTable
            items={items}
            isOwner={isOwner}
            selectedKeys={selectedKeys}
            onToggleAllPage={toggleAllOnPage}
            onToggleSelectedKey={toggleSelectedKey}
            onSaveRow={handleSaveRow}
          />

          <Pagination
            variant="plain"
            page={pagination.page}
            totalPages={pagination.totalPages}
            totalItems={pagination.totalCount}
            pageSize={pagination.pageSize}
            pageSizeOptions={ADMIN_PAGINATION_PAGE_SIZES.AVAILABILITY}
            itemLabel="SKU"
            isDisabled={isFetching}
            onPageChange={updatePage}
            onPageSizeChange={updatePageSize}
          />
        </>
      )}
    </section>
  );
}
