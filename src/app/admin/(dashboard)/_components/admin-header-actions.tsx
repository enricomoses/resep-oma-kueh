'use client';

import { Plus, RefreshCw } from 'lucide-react';
import type { ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import { cn } from '@/utils';

interface AdminHeaderActionsProps {
  onRefresh?: () => void;
  refreshLabel?: string;
  isRefreshing?: boolean;
  onAdd?: () => void;
  addLabel?: string;
  addDisabled?: boolean;
  children?: ReactNode;
  className?: string;
}

export function AdminHeaderActions({
  onRefresh,
  refreshLabel = 'Muat Ulang',
  isRefreshing = false,
  onAdd,
  addLabel,
  addDisabled = false,
  children,
  className,
}: AdminHeaderActionsProps) {
  return (
    <div className={cn('admin-inline-actions', className)}>
      {onRefresh ? (
        <Button
          type="button"
          variant="secondary"
          size="sm"
          loading={isRefreshing}
          loadingLabel={refreshLabel}
          onClick={onRefresh}
        >
          <RefreshCw size={16} aria-hidden="true" />
          <span>{refreshLabel}</span>
        </Button>
      ) : null}
      {onAdd && addLabel ? (
        <Button
          type="button"
          variant="primary"
          size="sm"
          disabled={addDisabled}
          onClick={onAdd}
        >
          <Plus size={16} aria-hidden="true" />
          <span>{addLabel}</span>
        </Button>
      ) : null}
      {children ?? null}
    </div>
  );
}
