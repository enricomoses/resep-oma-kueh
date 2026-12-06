'use client';

import { Button } from '@/components/ui/button';
import { cn } from '@/utils';

interface AdminPaginationBarProps {
  page: number;
  totalPages: number;
  totalItems: number;
  itemLabel?: string;
  isDisabled?: boolean;
  onPrev: () => void;
  onNext: () => void;
  className?: string;
}

export function AdminPaginationBar({
  page,
  totalPages,
  totalItems,
  itemLabel = 'item',
  isDisabled = false,
  onPrev,
  onNext,
  className,
}: AdminPaginationBarProps) {
  return (
    <div className={cn('admin-avail-pagination', className)}>
      <span className="admin-avail-pagination-info">
        Halaman {page} dari {totalPages} ({totalItems} {itemLabel})
      </span>
      <div className="admin-inline-actions">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={page <= 1 || isDisabled}
          onClick={onPrev}
        >
          <span>Sebelumnya</span>
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={page >= totalPages || isDisabled}
          onClick={onNext}
        >
          <span>Berikutnya</span>
        </Button>
      </div>
    </div>
  );
}
