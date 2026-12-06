'use client';

import type { ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import { cn } from '@/utils';

interface AdminDialogActionsProps {
  onCancel: () => void;
  cancelLabel?: string;
  submitLabel: string;
  loadingLabel?: string;
  isSaving?: boolean;
  submitDisabled?: boolean;
  submitIcon?: ReactNode;
  size?: 'sm' | 'md';
  className?: string;
}

export function AdminDialogActions({
  onCancel,
  cancelLabel = 'Batal',
  submitLabel,
  loadingLabel = 'Menyimpan...',
  isSaving = false,
  submitDisabled = false,
  submitIcon,
  size,
  className,
}: AdminDialogActionsProps) {
  return (
    <div className={cn(className ?? 'admin-modal-actions')}>
      <Button
        type="button"
        variant="secondary"
        size={size}
        disabled={isSaving}
        onClick={onCancel}
      >
        {cancelLabel}
      </Button>
      <Button
        type="submit"
        variant="primary"
        size={size}
        loading={isSaving}
        loadingLabel={loadingLabel}
        disabled={isSaving || submitDisabled}
      >
        {submitIcon ?? null}
        {submitLabel}
      </Button>
    </div>
  );
}
