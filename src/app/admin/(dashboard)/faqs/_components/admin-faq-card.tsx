import { AdminPublishingStatusBadge } from '@/app/admin/(dashboard)/_components/admin-publishing-status-badge';
import { AdminRowActions } from '@/app/admin/(dashboard)/_components/admin-row-actions';
import type { AdminFaqItem } from '@/types/admin-cms';
import { cn } from '@/utils';

interface AdminFaqCardProps {
  item: AdminFaqItem;
  onEdit: (item: AdminFaqItem) => void;
  onPublish: (item: AdminFaqItem) => void;
  onArchive: (item: AdminFaqItem) => void;
  className?: string;
}

export function AdminFaqCard({
  item,
  onEdit,
  onPublish,
  onArchive,
  className,
}: AdminFaqCardProps) {
  return (
    <li className={cn('admin-faq-row', className)}>
      <div className="admin-faq-main">
        <div className="admin-faq-meta">
          <span className="admin-faq-category">{item.category}</span>
          <AdminPublishingStatusBadge status={item.status} />
          <span className="admin-faq-sort">Urutan #{item.sortOrder}</span>
        </div>

        <h3 className="admin-faq-question admin-wrap-text">{item.question}</h3>
        <p className="admin-faq-answer admin-wrap-text">{item.answer}</p>
      </div>

      <AdminRowActions
        className="admin-faq-actions"
        onEdit={() => onEdit(item)}
        showPublish={item.status === 'draft'}
        onPublish={() => onPublish(item)}
        showArchive={item.status !== 'archived'}
        onArchive={() => onArchive(item)}
      />
    </li>
  );
}
