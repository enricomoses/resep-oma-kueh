'use client';

import { AdminSearchInput } from '@/app/admin/(dashboard)/_components/admin-search-input';
import { Card } from '@/components/ui/card';
import { Select } from '@/components/ui/select';
import type {
  AdminChatResponseStatus,
  AdminChatReviewStatus,
} from '@/types/admin-chats';
import { cn } from '@/utils';

interface BranchOption {
  id: string;
  code: string;
  name: string;
}

interface AdminChatsFilterBarProps {
  search: string;
  reviewStatus: 'all' | AdminChatReviewStatus;
  responseStatus: 'all' | AdminChatResponseStatus;
  branchId: string;
  branches: readonly BranchOption[];
  onSearchChange: (value: string) => void;
  onReviewStatusChange: (value: 'all' | AdminChatReviewStatus) => void;
  onResponseStatusChange: (value: 'all' | AdminChatResponseStatus) => void;
  onBranchIdChange: (value: string) => void;
  className?: string;
}

export function AdminChatsFilterBar({
  search,
  reviewStatus,
  responseStatus,
  branchId,
  branches,
  onSearchChange,
  onReviewStatusChange,
  onResponseStatusChange,
  onBranchIdChange,
  className,
}: AdminChatsFilterBarProps) {
  return (
    <Card tone="surface" className={cn('admin-chats-filter-bar', className)}>
      <AdminSearchInput
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        placeholder="Cari pertanyaan user, jawaban AI, atau catatan..."
        ariaLabel="Cari log chat AI"
        wrapperClassName="admin-chats-search-wrap"
        iconClassName="admin-chats-search-icon"
        inputClassName="admin-chats-search-input"
      />

      <Select
        aria-label="Filter status evaluasi"
        sizeVariant="compact"
        value={reviewStatus}
        onChange={(e) =>
          onReviewStatusChange(e.target.value as 'all' | AdminChatReviewStatus)
        }
      >
        <option value="all">Semua Evaluasi</option>
        <option value="unreviewed">Belum Direview</option>
        <option value="good">Jawaban Baik</option>
        <option value="needs_improvement">Perlu Perbaikan</option>
        <option value="flagged">Ditandai (Flagged)</option>
      </Select>

      <Select
        aria-label="Filter status respons"
        sizeVariant="compact"
        value={responseStatus}
        onChange={(e) =>
          onResponseStatusChange(
            e.target.value as 'all' | AdminChatResponseStatus,
          )
        }
      >
        <option value="all">Semua Status Respons</option>
        <option value="ok">Berhasil (OK)</option>
        <option value="refused">Ditolak Kebijakan</option>
        <option value="error">Error / Gangguan</option>
      </Select>

      <Select
        aria-label="Filter cabang"
        sizeVariant="compact"
        value={branchId}
        onChange={(e) => onBranchIdChange(e.target.value)}
      >
        <option value="all">Semua Cabang</option>
        <option value="none">Tanpa Cabang</option>
        {branches.map((branch) => (
          <option key={branch.id} value={branch.id}>
            {branch.name}
          </option>
        ))}
      </Select>
    </Card>
  );
}
