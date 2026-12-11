'use client';

import { Archive, CheckCircle2, Pencil } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { cn } from '@/utils';

interface AdminRowActionsProps {
  onEdit: () => void;
  editLabel?: string;
  onPublish?: () => void;
  publishLabel?: string;
  showPublish?: boolean;
  isPublishing?: boolean;
  onArchive?: () => void;
  archiveLabel?: string;
  showArchive?: boolean;
  iconOnly?: boolean;
  disabled?: boolean;
  className?: string;
}

export function AdminRowActions({
  onEdit,
  editLabel = 'Ubah',
  onPublish,
  publishLabel = 'Publikasikan',
  showPublish = false,
  isPublishing = false,
  onArchive,
  archiveLabel = 'Arsipkan',
  showArchive = false,
  iconOnly = false,
  disabled = false,
  className,
}: AdminRowActionsProps) {
  const iconSize = iconOnly ? 16 : 14;

  return (
    <div
      className={cn(
        iconOnly ? 'admin-table-actions' : 'admin-inline-actions',
        className,
      )}
    >
      <Button
        type="button"
        variant="secondary"
        size="sm"
        className={cn(
          iconOnly && 'admin-table-icon-btn admin-table-icon-btn--primary',
        )}
        aria-label={iconOnly ? editLabel : undefined}
        title={iconOnly ? editLabel : undefined}
        disabled={disabled}
        onClick={onEdit}
      >
        <Pencil size={iconSize} strokeWidth={1.85} aria-hidden="true" />
        {iconOnly ? null : <span>{editLabel}</span>}
      </Button>
      {showPublish && onPublish ? (
        <Button
          type="button"
          variant="secondary"
          size="sm"
          className={cn(
            iconOnly && 'admin-table-icon-btn admin-table-icon-btn--success',
          )}
          aria-label={iconOnly ? publishLabel : undefined}
          title={iconOnly ? publishLabel : undefined}
          loading={isPublishing}
          loadingLabel={iconOnly ? '' : undefined}
          disabled={disabled}
          onClick={onPublish}
        >
          <CheckCircle2 size={iconSize} strokeWidth={1.85} aria-hidden="true" />
          {iconOnly ? null : <span>{publishLabel}</span>}
        </Button>
      ) : null}
      {showArchive && onArchive ? (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className={cn(
            iconOnly && 'admin-table-icon-btn admin-table-icon-btn--danger',
          )}
          aria-label={iconOnly ? archiveLabel : undefined}
          title={iconOnly ? archiveLabel : undefined}
          disabled={disabled}
          onClick={onArchive}
        >
          <Archive size={iconSize} strokeWidth={1.85} aria-hidden="true" />
          {iconOnly ? null : <span>{archiveLabel}</span>}
        </Button>
      ) : null}
    </div>
  );
}
