'use client';

import { Pencil } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { ADMIN_CATALOG_COPY } from '@/constants/admin-catalog.constant';
import type { AdminFaqItem } from '@/types/admin-cms';
import { cn } from '@/utils';

const FAQ_DATE_FORMATTER = new Intl.DateTimeFormat('id-ID', {
  dateStyle: 'medium',
  timeStyle: 'short',
});

function formatTimestamp(iso: string): string {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? iso : FAQ_DATE_FORMATTER.format(date);
}

interface AdminFaqDetailDialogProps {
  item: AdminFaqItem | null;
  onOpenChange: (open: boolean) => void;
  onEdit: (item: AdminFaqItem) => void;
  className?: string;
}

/** Read-only detail modal showing the full FAQ question, answer, and metadata. */
export function AdminFaqDetailDialog({
  item,
  onOpenChange,
  onEdit,
  className,
}: AdminFaqDetailDialogProps) {
  return (
    <Dialog
      open={Boolean(item)}
      onOpenChange={onOpenChange}
      title="Detail FAQ"
      className={cn('admin-faq-detail-dialog', className)}
    >
      {item ? (
        <div className="admin-faq-detail">
          <div className="admin-faq-detail-bar">
            <span className="admin-faq-category">{item.category}</span>
            <span
              className={cn(
                'admin-table-status',
                `admin-table-status--${item.status}`,
              )}
            >
              <span className="admin-table-status-dot" aria-hidden="true" />
              <span>
                {ADMIN_CATALOG_COPY.CATEGORIES.STATUS_LABELS[item.status]}
              </span>
            </span>
            <span className="admin-faq-detail-order">
              Urutan #{item.sortOrder}
            </span>
          </div>

          <div className="admin-faq-detail-content">
            <div className="admin-faq-detail-block">
              <p className="admin-faq-detail-label">Pertanyaan</p>
              <p className="admin-faq-detail-question">{item.question}</p>
            </div>

            <div className="admin-faq-detail-block">
              <p className="admin-faq-detail-label">Jawaban</p>
              <p className="admin-faq-detail-answer">{item.answer}</p>
            </div>
          </div>

          <dl className="admin-faq-detail-meta">
            <div className="admin-faq-detail-meta-item">
              <dt>Dibuat</dt>
              <dd>{formatTimestamp(item.createdAt)}</dd>
            </div>
            <div className="admin-faq-detail-meta-item">
              <dt>Terakhir Diperbarui</dt>
              <dd>{formatTimestamp(item.updatedAt)}</dd>
            </div>
          </dl>

          <div className="admin-faq-dialog-footer">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onOpenChange(false)}
            >
              Tutup
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() => {
                onOpenChange(false);
                onEdit(item);
              }}
            >
              <Pencil size={15} aria-hidden="true" />
              <span>Ubah FAQ</span>
            </Button>
          </div>
        </div>
      ) : null}
    </Dialog>
  );
}
