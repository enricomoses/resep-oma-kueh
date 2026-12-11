'use client';

import { Pencil } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { ADMIN_CATALOG_COPY } from '@/constants/admin-catalog.constant';
import type { AdminTestimonialItem } from '@/types/admin-cms';
import { cn } from '@/utils';

const TESTIMONIAL_DATE_FORMATTER = new Intl.DateTimeFormat('id-ID', {
  dateStyle: 'medium',
  timeStyle: 'short',
});

function formatTimestamp(iso: string | null): string {
  if (!iso) return '—';
  const date = new Date(iso);
  return Number.isNaN(date.getTime())
    ? iso
    : TESTIMONIAL_DATE_FORMATTER.format(date);
}

interface AdminTestimonialDetailDialogProps {
  item: AdminTestimonialItem | null;
  onOpenChange: (open: boolean) => void;
  onEdit: (item: AdminTestimonialItem) => void;
  className?: string;
}

/** Read-only detail modal showing full testimonial quote, consent metadata, and source info. */
export function AdminTestimonialDetailDialog({
  item,
  onOpenChange,
  onEdit,
  className,
}: AdminTestimonialDetailDialogProps) {
  const hasConsent = Boolean(item?.consentAt && item?.consentReference);

  return (
    <Dialog
      open={Boolean(item)}
      onOpenChange={onOpenChange}
      title="Detail Testimoni"
      className={cn('admin-testi-detail-dialog', className)}
    >
      {item ? (
        <div className="admin-testi-detail">
          <div className="admin-testi-detail-bar">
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

            <span
              className={cn(
                'admin-table-status',
                hasConsent
                  ? 'admin-table-status--published'
                  : 'admin-table-status--archived',
              )}
            >
              <span className="admin-table-status-dot" aria-hidden="true" />
              <span>{hasConsent ? 'Izin Tercatat' : 'Belum Ada Izin'}</span>
            </span>

            {item.rating !== null ? (
              <Badge tone="accent">{item.rating}/5</Badge>
            ) : (
              <Badge tone="neutral">Tanpa Rating</Badge>
            )}

            <span className="admin-testi-detail-order">
              Urutan #{item.sortOrder}
            </span>
          </div>

          <div className="admin-testi-detail-block">
            <p className="admin-testi-dialog-label">Pelanggan</p>
            <p className="admin-testi-detail-author">{item.displayName}</p>
          </div>

          <div className="admin-testi-detail-block">
            <p className="admin-testi-dialog-label">Kutipan Testimoni</p>
            <blockquote className="admin-testi-detail-quote">
              “{item.quote}”
            </blockquote>
          </div>

          <dl className="admin-testi-detail-meta">
            <div className="admin-testi-detail-meta-item">
              <dt>Sumber</dt>
              <dd>{item.sourceLabel ?? '—'}</dd>
            </div>
            <div className="admin-testi-detail-meta-item">
              <dt>Referensi Izin Privat (Owner)</dt>
              <dd>{item.consentReference ?? '—'}</dd>
            </div>
            <div className="admin-testi-detail-meta-item">
              <dt>Tanggal Persetujuan</dt>
              <dd>{formatTimestamp(item.consentAt)}</dd>
            </div>
            <div className="admin-testi-detail-meta-item">
              <dt>Terakhir Diperbarui</dt>
              <dd>{formatTimestamp(item.updatedAt)}</dd>
            </div>
          </dl>

          <div className="admin-testi-dialog-footer">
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
              <span>Ubah &amp; Catat Izin</span>
            </Button>
          </div>
        </div>
      ) : null}
    </Dialog>
  );
}
