'use client';

import { RefreshCw } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { cn } from '@/utils';

interface AdminRefreshButtonProps {
  onClick: () => void;
  label?: string;
  isRefreshing?: boolean;
  disabled?: boolean;
  iconSize?: number;
  className?: string;
}

export function AdminRefreshButton({
  onClick,
  label = 'Muat ulang',
  isRefreshing = false,
  disabled = false,
  iconSize = 16,
  className,
}: AdminRefreshButtonProps) {
  return (
    <Button
      type="button"
      variant="secondary"
      size="sm"
      className={cn('admin-refresh-icon-btn', className)}
      disabled={disabled || isRefreshing}
      aria-label={label}
      title={label}
      aria-busy={isRefreshing || undefined}
      onClick={onClick}
    >
      <RefreshCw size={iconSize} aria-hidden="true" />
    </Button>
  );
}
