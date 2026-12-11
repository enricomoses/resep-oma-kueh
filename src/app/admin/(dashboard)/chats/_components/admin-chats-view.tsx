'use client';

import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  MessageSquareText,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'react-toastify';

import { AdminHeaderActions } from '@/app/admin/(dashboard)/_components/admin-header-actions';
import { AdminSectionHeader } from '@/app/admin/(dashboard)/_components/admin-section-header';
import { StatCard } from '@/components/common/cards/stat-card';
import { ConfirmDialog } from '@/components/common/feedback/confirm-dialog';
import { EmptyState } from '@/components/common/feedback/empty-state';
import { Feedback } from '@/components/ui/feedback';
import { Pagination } from '@/components/ui/pagination';
import { ADMIN_PAGINATION_PAGE_SIZES } from '@/constants/pagination.constant';
import {
  useAdminChatsQuery,
  useDeleteAdminChatMutation,
  useUpdateAdminChatReviewMutation,
} from '@/hooks/queries/use-admin-chats';
import { ApiClientError } from '@/lib/errors';
import '@/styles/features/admin-chats.css';
import type {
  AdminChatItem,
  AdminChatListResponse,
  AdminChatResponseStatus,
  AdminChatReviewStatus,
} from '@/types/admin-chats';
import type { AdminSessionProfile } from '@/types/auth';
import { cn } from '@/utils';

import { AdminChatDetailDialog } from './admin-chat-detail-dialog';
import { AdminChatsFilterBar } from './admin-chats-filter-bar';
import { AdminChatsTable } from './admin-chats-table';

interface AdminChatsViewProps {
  profile: AdminSessionProfile;
  initialData?: AdminChatListResponse;
  className?: string;
}

export function AdminChatsView({
  profile,
  initialData,
  className,
}: AdminChatsViewProps) {
  const initialLimit = initialData?.pagination.limit ?? 15;
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(initialLimit);
  const [search, setSearch] = useState('');
  const [reviewStatus, setReviewStatus] = useState<
    'all' | AdminChatReviewStatus
  >('all');
  const [responseStatus, setResponseStatus] = useState<
    'all' | AdminChatResponseStatus
  >('all');
  const [branchId, setBranchId] = useState('all');
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminChatItem | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);

  const isDefaultQuery =
    page === 1 &&
    limit === initialLimit &&
    search === '' &&
    reviewStatus === 'all' &&
    responseStatus === 'all' &&
    branchId === 'all';

  const { data, isFetching, isError, refetch } = useAdminChatsQuery(
    profile,
    {
      page,
      limit,
      search,
      reviewStatus,
      responseStatus,
      branchId,
    },
    isDefaultQuery ? initialData : undefined,
  );

  const updateReview = useUpdateAdminChatReviewMutation(profile);
  const deleteChat = useDeleteAdminChatMutation(profile);

  const summary = data?.summary ?? {
    total: 0,
    unreviewed: 0,
    needsAttention: 0,
    good: 0,
  };
  const items = data?.items ?? [];
  const branches = data?.branches ?? [];
  const pagination = data?.pagination ?? {
    page: 1,
    limit: 15,
    total: 0,
    totalPages: 1,
  };

  async function handleSaveReview(
    id: string,
    payload: { reviewStatus: AdminChatReviewStatus; reviewNote: string | null },
  ) {
    setActionError(null);
    setSavingId(id);
    try {
      await updateReview.mutateAsync({ id, payload });
      toast.success('Evaluasi log chat berhasil disimpan.');
    } catch (err) {
      setActionError(
        err instanceof ApiClientError
          ? err.message
          : 'Gagal menyimpan evaluasi log chat.',
      );
    } finally {
      setSavingId(null);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setActionError(null);
    try {
      await deleteChat.mutateAsync(deleteTarget.id);
      toast.success('Log chat berhasil dihapus.');
      if (selectedChatId === deleteTarget.id) {
        setSelectedChatId(null);
      }
      setDeleteTarget(null);
    } catch (err) {
      setActionError(
        err instanceof ApiClientError
          ? err.message
          : 'Gagal menghapus log chat.',
      );
    }
  }

  return (
    <section
      className={cn('admin-section admin-chats-section', className)}
      aria-labelledby="admin-chats-title"
    >
      <AdminSectionHeader
        titleId="admin-chats-title"
        title="Log & Evaluasi Chat AI"
        description="Pantau pertanyaan pengunjung dan kualitas jawaban Ask Oma untuk terus menyempurnakan katalog, FAQ, dan akurasi asisten AI."
        actions={
          <AdminHeaderActions
            onRefresh={() => void refetch()}
            refreshLabel="Muat ulang log chat"
            isRefreshing={isFetching}
          />
        }
      />

      <div className="admin-chats-stats-grid">
        <StatCard
          label="Total Percakapan"
          value={summary.total}
          icon={<MessageSquareText size={18} />}
        />
        <StatCard
          label="Belum Direview"
          value={summary.unreviewed}
          icon={<Clock size={18} />}
        />
        <StatCard
          label="Perlu Perhatian"
          value={summary.needsAttention}
          badgeTone={summary.needsAttention > 0 ? 'danger' : 'neutral'}
          icon={<AlertTriangle size={18} />}
        />
        <StatCard
          label="Jawaban Baik"
          value={summary.good}
          badgeTone="success"
          icon={<CheckCircle2 size={18} />}
        />
      </div>

      {isError ? (
        <Feedback
          tone="error"
          title="Gagal memuat log chat AI. Silakan coba muat ulang."
          announce
        />
      ) : null}

      {actionError ? (
        <Feedback tone="error" title={actionError} announce />
      ) : null}

      <AdminChatsFilterBar
        search={search}
        reviewStatus={reviewStatus}
        responseStatus={responseStatus}
        branchId={branchId}
        branches={branches}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        onReviewStatusChange={(val) => {
          setReviewStatus(val);
          setPage(1);
        }}
        onResponseStatusChange={(val) => {
          setResponseStatus(val);
          setPage(1);
        }}
        onBranchIdChange={(val) => {
          setBranchId(val);
          setPage(1);
        }}
      />

      {items.length === 0 ? (
        <EmptyState
          tone="cream"
          icon={
            <MessageSquareText
              size={24}
              strokeWidth={1.65}
              aria-hidden="true"
            />
          }
          title="Belum ada log percakapan AI yang sesuai filter"
          description="Pertanyaan yang dikirim pengunjung melalui widget Ask Oma akan otomatis tercatat di sini."
        />
      ) : (
        <>
          <AdminChatsTable
            items={items}
            selectedChatId={selectedChatId}
            onSelectChat={setSelectedChatId}
          />

          <Pagination
            variant="plain"
            page={pagination.page}
            totalPages={pagination.totalPages}
            totalItems={pagination.total}
            pageSize={pagination.limit}
            pageSizeOptions={ADMIN_PAGINATION_PAGE_SIZES.CHATS}
            itemLabel="log chat"
            isDisabled={isFetching}
            onPageChange={(nextPage) =>
              setPage(Math.min(Math.max(1, nextPage), pagination.totalPages))
            }
            onPageSizeChange={(nextLimit) => {
              setLimit(nextLimit);
              setPage(1);
            }}
          />
        </>
      )}

      <AdminChatDetailDialog
        profile={profile}
        chatId={selectedChatId}
        isSaving={Boolean(selectedChatId && savingId === selectedChatId)}
        onClose={() => setSelectedChatId(null)}
        onSaveReview={handleSaveReview}
        onRequestDelete={setDeleteTarget}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Hapus log chat ini?"
        description="Log pertanyaan dan jawaban AI ini akan dihapus permanen dari database monitoring."
        confirmLabel="Hapus Permanen"
        loadingLabel="Menghapus…"
        cancelLabel="Batal"
        confirmVariant="primary"
        isLoading={deleteChat.isPending}
        onConfirm={() => void handleConfirmDelete()}
      />
    </section>
  );
}
