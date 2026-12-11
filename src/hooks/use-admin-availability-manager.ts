'use client';

import { useEffect, useState } from 'react';

import { ADMIN_CATALOG_LIMITS } from '@/constants/admin-catalog.constant';
import { ApiClientError, extractAdminMutationError } from '@/lib/errors';
import { notifyError, notifySuccess } from '@/lib/toast';
import type {
  AdminAvailabilityListResponse,
  AdminAvailabilityOfferItem,
  AdminBulkAvailabilityResponse,
  AdminOfferAvailabilityStatus,
  UpsertBranchAvailabilityInput,
} from '@/types/admin-catalog';
import type { AdminSessionProfile } from '@/types/auth';

import {
  useAdminAvailability,
  useBulkUpdateAdminAvailability,
  useUpsertAdminAvailability,
} from '@/hooks/queries/use-admin-catalog';

interface UseAdminAvailabilityManagerOptions {
  profile: AdminSessionProfile;
  initialData: AdminAvailabilityListResponse;
}

export function getAvailabilityOfferKey(
  item: AdminAvailabilityOfferItem,
): string {
  return `${item.branchId}:${item.variantId}`;
}

/** Controller hook managing branch availability filters, row mutations, and bulk updates. */
export function useAdminAvailabilityManager({
  profile,
  initialData,
}: UseAdminAvailabilityManagerOptions) {
  const isOwner = profile.role === 'owner';

  const [branchIdFilter, setBranchIdFilter] = useState<string>(
    profile.role === 'branch_admin' ? (profile.branchId ?? '') : '',
  );
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [listedFilter, setListedFilter] = useState<
    'all' | 'listed' | 'unlisted'
  >('all');
  const [statusFilter, setStatusFilter] = useState<
    'all' | AdminOfferAvailabilityStatus
  >('all');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialData.pagination.pageSize);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const trimmed = searchInput.trim();
      setDebouncedSearch((prev) => {
        if (prev !== trimmed) {
          setPage(1);
        }
        return trimmed;
      });
    }, ADMIN_CATALOG_LIMITS.SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);
  const [bulkListed, setBulkListed] = useState<'listed' | 'unlisted'>('listed');
  const [bulkStatus, setBulkStatus] =
    useState<AdminOfferAvailabilityStatus>('available');
  const [bulkStockText, setBulkStockText] = useState('');
  const [bulkResult, setBulkResult] =
    useState<AdminBulkAvailabilityResponse | null>(null);
  const [bulkError, setBulkError] = useState<string | null>(null);

  const queryParams = {
    branchId: branchIdFilter || undefined,
    search: debouncedSearch || undefined,
    availabilityStatus: statusFilter === 'all' ? undefined : statusFilter,
    listed: listedFilter,
    page,
    pageSize,
  };

  const isDefaultQuery =
    (!branchIdFilter ||
      (profile.role === 'branch_admin' &&
        branchIdFilter === profile.branchId)) &&
    !debouncedSearch &&
    statusFilter === 'all' &&
    listedFilter === 'all' &&
    page === 1 &&
    pageSize === initialData.pagination.pageSize;

  const availabilityQuery = useAdminAvailability(
    profile,
    queryParams,
    isDefaultQuery ? initialData : undefined,
  );
  const upsertMutation = useUpsertAdminAvailability();
  const bulkMutation = useBulkUpdateAdminAvailability();

  const data = availabilityQuery.data ?? initialData;
  const items = data.items;
  const branches = data.branches;
  const pagination = data.pagination;

  const selectedItems = items.filter((item) =>
    selectedKeys.includes(getAvailabilityOfferKey(item)),
  );

  function updatePage(nextPage: number) {
    setPage(Math.min(Math.max(1, nextPage), pagination.totalPages));
    setSelectedKeys([]);
  }

  function updatePageSize(nextPageSize: number) {
    setPageSize(nextPageSize);
    setPage(1);
    setSelectedKeys([]);
  }

  function updateSearch(value: string) {
    setSearchInput(value);
    setPage(1);
  }

  function updateBranchFilter(value: string) {
    setBranchIdFilter(value);
    setPage(1);
  }

  function updateListedFilter(value: 'all' | 'listed' | 'unlisted') {
    setListedFilter(value);
    setPage(1);
  }

  function updateStatusFilter(value: 'all' | AdminOfferAvailabilityStatus) {
    setStatusFilter(value);
    setPage(1);
  }

  function toggleAllOnPage() {
    if (selectedItems.length === items.length && items.length > 0) {
      setSelectedKeys([]);
    } else {
      setSelectedKeys(items.map(getAvailabilityOfferKey));
    }
  }

  function toggleSelectedKey(key: string, checked: boolean) {
    setSelectedKeys((prev) =>
      checked
        ? Array.from(new Set([...prev, key]))
        : prev.filter((itemKey) => itemKey !== key),
    );
  }

  async function handleSaveRow(
    offer: AdminAvailabilityOfferItem,
    payload: UpsertBranchAvailabilityInput,
  ) {
    try {
      await upsertMutation.mutateAsync({
        branchId: offer.branchId,
        variantId: offer.variantId,
        payload,
      });
    } catch (error) {
      if (error instanceof ApiClientError && error.status === 409) {
        void availabilityQuery.refetch();
      }
      throw error;
    }
  }

  async function handleBulkSubmit() {
    setBulkError(null);
    setBulkResult(null);

    if (selectedItems.length === 0) {
      const msg = 'Pilih minimal 1 SKU pada daftar untuk pembaruan massal.';
      setBulkError(msg);
      notifyError(msg, { toastId: 'admin-avail-bulk-error' });
      return;
    }

    const parsedStock =
      bulkStockText.trim() === ''
        ? null
        : Number.parseInt(bulkStockText.trim(), 10);
    if (
      bulkStockText.trim() !== '' &&
      (parsedStock === null || Number.isNaN(parsedStock) || parsedStock < 0)
    ) {
      const msg = 'Stok massal harus bilangan bulat >= 0 atau kosong.';
      setBulkError(msg);
      notifyError(msg, { toastId: 'admin-avail-bulk-error' });
      return;
    }

    try {
      const response = await bulkMutation.mutateAsync({
        items: selectedItems.map((item) => ({
          branchId: item.branchId,
          variantId: item.variantId,
          expectedOfferUpdatedAt: item.offerUpdatedAt,
          isListed: bulkListed === 'listed',
          availabilityStatus: bulkStatus,
          stockQuantity: parsedStock,
        })),
      });
      if (response.data.succeededCount > 0) {
        setSelectedKeys([]);
      }
      if (response.data.failedCount > 0) {
        setBulkResult(response.data);
        notifyError(
          `${response.data.succeededCount} dari ${response.data.totalCount} SKU berhasil diperbarui; ${response.data.failedCount} gagal.`,
          { toastId: 'admin-avail-bulk' },
        );
      } else {
        setBulkResult(null);
        notifySuccess(
          `${response.data.succeededCount} dari ${response.data.totalCount} SKU berhasil diperbarui.`,
          { toastId: 'admin-avail-bulk' },
        );
      }
    } catch (error) {
      const msg = extractAdminMutationError(
        error,
        'Pembaruan massal gagal dijalankan.',
      ).message;
      setBulkError(msg);
      notifyError(msg, { toastId: 'admin-avail-bulk-error' });
    }
  }

  return {
    isOwner,
    items,
    branches,
    pagination,
    isFetching: availabilityQuery.isFetching,
    queryErrorMessage:
      availabilityQuery.error instanceof ApiClientError
        ? availabilityQuery.error.message
        : null,
    refetch: availabilityQuery.refetch,
    branchIdFilter,
    searchInput,
    listedFilter,
    statusFilter,
    selectedKeys,
    selectedCount: selectedItems.length,
    bulkListed,
    setBulkListed,
    bulkStatus,
    setBulkStatus,
    bulkStockText,
    setBulkStockText,
    bulkResult,
    bulkError,
    isBulkSubmitting: bulkMutation.isPending,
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
  };
}
