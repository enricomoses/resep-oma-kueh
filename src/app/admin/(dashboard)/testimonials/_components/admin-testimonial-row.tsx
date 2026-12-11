import { Eye } from 'lucide-react';

import { AdminRowActions } from '@/app/admin/(dashboard)/_components/admin-row-actions';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ADMIN_CATALOG_COPY } from '@/constants/admin-catalog.constant';
import type { AdminTestimonialItem } from '@/types/admin-cms';
import { cn } from '@/utils';

interface AdminTestimonialRowProps {
  item: AdminTestimonialItem;
  onViewDetail: (item: AdminTestimonialItem) => void;
  onEdit: (item: AdminTestimonialItem) => void;
  onPublish: (item: AdminTestimonialItem) => void;
  onArchive: (item: AdminTestimonialItem) => void;
  className?: string;
}

export function AdminTestimonialRow({
  item,
  onViewDetail,
  onEdit,
  onPublish,
  onArchive,
  className,
}: AdminTestimonialRowProps) {
  const hasConsent = Boolean(item.consentAt && item.consentReference);

  return (
    <tr className={cn(className)}>
      <td className="admin-table-cell-order">#{item.sortOrder}</td>

      <td className="admin-table-cell-name">
        <span className="admin-table-name" title={item.displayName}>
          {item.displayName}
        </span>
      </td>

      <td>
        <span className="admin-testi-quote-cell" title={item.quote}>
          “{item.quote}”
        </span>
      </td>

      <td className="admin-table-cell-nowrap">
        {item.rating !== null ? (
          <Badge tone="accent">{item.rating}/5</Badge>
        ) : (
          <Badge tone="neutral">Tanpa Rating</Badge>
        )}
      </td>

      <td className="admin-table-cell-nowrap">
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
      </td>

      <td className="admin-table-cell-nowrap">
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
      </td>

      <td className="admin-table-cell-actions">
        <div className="admin-table-actions">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="admin-table-icon-btn"
            aria-label="Lihat Detail"
            title="Lihat Detail"
            onClick={() => onViewDetail(item)}
          >
            <Eye size={16} strokeWidth={1.85} aria-hidden="true" />
          </Button>
          <AdminRowActions
            iconOnly
            editLabel="Ubah & Catat Izin"
            onEdit={() => onEdit(item)}
            showPublish={item.status === 'draft' && hasConsent}
            onPublish={() => onPublish(item)}
            showArchive={item.status !== 'archived'}
            onArchive={() => onArchive(item)}
          />
        </div>
      </td>
    </tr>
  );
}
