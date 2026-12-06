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
  disabled = false,
  className,
}: AdminRowActionsProps) {
  return (
    <div className={cn(className ?? 'admin-inline-actions')}>
      <Button
        type="button"
        variant="secondary"
        size="sm"
        disabled={disabled}
        onClick={onEdit}
      >
        <Pencil size={14} aria-hidden="true" />
        <span>{editLabel}</span>
      </Button>
      {showPublish && onPublish ? (
        <Button
          type="button"
          variant="secondary"
          size="sm"
          loading={isPublishing}
          disabled={disabled}
          onClick={onPublish}
        >
          <CheckCircle2 size={14} aria-hidden="true" />
          <span>{publishLabel}</span>
        </Button>
      ) : null}
      {showArchive && onArchive ? (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={disabled}
          onClick={onArchive}
        >
          <Archive size={14} aria-hidden="true" />
          <span>{archiveLabel}</span>
        </Button>
      ) : null}
    </div>
  );
}
