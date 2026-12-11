import { Eye } from 'lucide-react';

import { AdminRowActions } from '@/app/admin/(dashboard)/_components/admin-row-actions';
import { Button } from '@/components/ui/button';
import { ADMIN_CATALOG_COPY } from '@/constants/admin-catalog.constant';
import type { AdminFaqItem } from '@/types/admin-cms';
import { cn } from '@/utils';

interface AdminFaqRowProps {
  item: AdminFaqItem;
  onViewDetail: (item: AdminFaqItem) => void;
  onEdit: (item: AdminFaqItem) => void;
  onPublish: (item: AdminFaqItem) => void;
  onArchive: (item: AdminFaqItem) => void;
  className?: string;
}

export function AdminFaqRow({
  item,
  onViewDetail,
  onEdit,
  onPublish,
  onArchive,
  className,
}: AdminFaqRowProps) {
  return (
    <tr className={cn(className)}>
      <td className="admin-table-cell-order">#{item.sortOrder}</td>

      <td className="admin-table-cell-name">
        <span className="admin-table-name" title={item.question}>
          {item.question}
        </span>
      </td>

      <td>
        <span className="admin-faq-answer-cell" title={item.answer}>
          {item.answer}
        </span>
      </td>

      <td className="admin-table-cell-nowrap">
        <span className="admin-faq-category">{item.category}</span>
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
            onEdit={() => onEdit(item)}
            showPublish={item.status === 'draft'}
            onPublish={() => onPublish(item)}
            showArchive={item.status !== 'archived'}
            onArchive={() => onArchive(item)}
          />
        </div>
      </td>
    </tr>
  );
}
