import { AdminPublishingStatusBadge } from '@/app/admin/(dashboard)/_components/admin-publishing-status-badge';
import { AdminRowActions } from '@/app/admin/(dashboard)/_components/admin-row-actions';
import { StatusIndicator } from '@/components/common/status/status-indicator';
import { Badge } from '@/components/ui/badge';
import type { AdminTestimonialItem } from '@/types/admin-cms';
import { cn } from '@/utils';

function toDateInputValue(iso: string | null): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().slice(0, 10);
}

interface AdminTestimonialCardProps {
  item: AdminTestimonialItem;
  onEdit: (item: AdminTestimonialItem) => void;
  onPublish: (item: AdminTestimonialItem) => void;
  onArchive: (item: AdminTestimonialItem) => void;
  className?: string;
}

export function AdminTestimonialCard({
  item,
  onEdit,
  onPublish,
  onArchive,
  className,
}: AdminTestimonialCardProps) {
  const hasConsent = Boolean(item.consentAt && item.consentReference);

  return (
    <li className={cn('admin-testi-row', className)}>
      <div className="admin-testi-main">
        <div className="admin-testi-meta">
          <h3 className="admin-testi-author admin-wrap-text">
            {item.displayName}
          </h3>
          <AdminPublishingStatusBadge status={item.status} />
          <StatusIndicator
            tone={hasConsent ? 'success' : 'neutral'}
            label={hasConsent ? 'Izin Tercatat' : 'Belum Ada Izin'}
          />
          {item.rating !== null ? (
            <Badge tone="accent">{item.rating}/5</Badge>
          ) : (
            <Badge tone="neutral">Tanpa Rating</Badge>
          )}
        </div>

        <blockquote className="admin-testi-quote admin-wrap-text">
          “{item.quote}”
        </blockquote>

        <p className="admin-testi-source admin-wrap-text">
          Sumber: {item.sourceLabel ?? '—'}
          {hasConsent
            ? ` · Referensi Izin Privat (Owner): ${item.consentReference} (${toDateInputValue(item.consentAt)})`
            : ''}
        </p>
      </div>

      <AdminRowActions
        className="admin-testi-actions"
        editLabel="Ubah & Catat Izin"
        onEdit={() => onEdit(item)}
        showPublish={item.status === 'draft' && hasConsent}
        onPublish={() => onPublish(item)}
        showArchive={item.status !== 'archived'}
        onArchive={() => onArchive(item)}
      />
    </li>
  );
}
