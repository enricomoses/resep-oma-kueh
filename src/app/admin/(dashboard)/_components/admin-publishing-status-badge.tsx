import { StatusIndicator } from '@/components/common/status/status-indicator';

export type PublishingStatus = 'draft' | 'published' | 'archived';

const STATUS_META: Record<
  PublishingStatus,
  { tone: 'accent' | 'success' | 'neutral'; label: string }
> = {
  draft: { tone: 'accent', label: 'Draf' },
  published: { tone: 'success', label: 'Terpublikasi' },
  archived: { tone: 'neutral', label: 'Diarsipkan' },
};

interface AdminPublishingStatusBadgeProps {
  status: PublishingStatus;
  labelOverride?: string;
  className?: string;
}

export function AdminPublishingStatusBadge({
  status,
  labelOverride,
  className,
}: AdminPublishingStatusBadgeProps) {
  const meta = STATUS_META[status];
  return (
    <StatusIndicator
      tone={meta.tone}
      label={labelOverride ?? meta.label}
      className={className}
    />
  );
}
