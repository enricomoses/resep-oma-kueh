'use client';

import { Plus } from 'lucide-react';
import type { ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import { cn } from '@/utils';

import { AdminRefreshButton } from './admin-refresh-button';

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
        <AdminRefreshButton
          onClick={onRefresh}
          label={refreshLabel}
          isRefreshing={isRefreshing}
        />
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
