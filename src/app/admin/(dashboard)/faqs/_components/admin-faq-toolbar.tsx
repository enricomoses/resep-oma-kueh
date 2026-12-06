'use client';

import { AdminSearchInput } from '@/app/admin/(dashboard)/_components/admin-search-input';
import { Card } from '@/components/ui/card';
import { FormField } from '@/components/ui/form-field';
import { Select } from '@/components/ui/select';
import type { AdminPublishingStatus } from '@/types/admin-cms';
import { cn } from '@/utils';

interface AdminFaqToolbarProps {
  searchQuery: string;
  onSearchQueryChange: (value: string) => void;
  statusFilter: 'all' | AdminPublishingStatus;
  onStatusFilterChange: (value: 'all' | AdminPublishingStatus) => void;
  totalCount: number;
  className?: string;
}

export function AdminFaqToolbar({
  searchQuery,
  onSearchQueryChange,
  statusFilter,
  onStatusFilterChange,
  totalCount,
  className,
}: AdminFaqToolbarProps) {
  return (
    <Card tone="surface" className={cn('admin-faq-toolbar', className)}>
      <FormField id="faq-search" label="Cari FAQ">
        {(fieldProps) => (
          <AdminSearchInput
            id={fieldProps.id}
            value={searchQuery}
            onChange={(e) => onSearchQueryChange(e.target.value)}
            placeholder="Cari pertanyaan, jawaban, atau kategori..."
            wrapperClassName="admin-faq-search-wrap"
            iconClassName="admin-faq-search-icon"
            inputClassName="admin-faq-search-input"
          />
        )}
      </FormField>

      <FormField id="faq-status-filter" label="Filter Status">
        {(fieldProps) => (
          <Select
            {...fieldProps}
            sizeVariant="compact"
            value={statusFilter}
            onChange={(e) =>
              onStatusFilterChange(
                e.target.value as 'all' | AdminPublishingStatus,
              )
            }
          >
            <option value="all">Semua ({totalCount})</option>
            <option value="published">Terpublikasi</option>
            <option value="draft">Draf</option>
            <option value="archived">Diarsipkan</option>
          </Select>
        )}
      </FormField>
    </Card>
  );
}
