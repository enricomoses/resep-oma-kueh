'use client';

import { Tag } from 'lucide-react';

import { EmptyState } from '@/components/common/feedback/empty-state';
import { Card } from '@/components/ui/card';
import { ADMIN_CATALOG_COPY } from '@/constants/admin-catalog.constant';
import type { AdminPromotionItem } from '@/types/promotion';
import { cn } from '@/utils';

import { AdminPromotionCard } from './admin-promotion-card';

interface AdminPromotionListSectionProps {
  promotions: readonly AdminPromotionItem[];
  onEdit: (item: AdminPromotionItem) => void;
  onArchive: (item: AdminPromotionItem) => void;
  className?: string;
}

export function AdminPromotionListSection({
  promotions,
  onEdit,
  onArchive,
  className,
}: AdminPromotionListSectionProps) {
  if (promotions.length === 0) {
    return (
      <EmptyState
        tone="cream"
        icon={<Tag size={24} strokeWidth={1.65} aria-hidden="true" />}
        title={ADMIN_CATALOG_COPY.PROMOTIONS.EMPTY}
        className={className}
      />
    );
  }

  return (
    <Card tone="surface" className={cn('admin-promo-panel', className)}>
      <ul className="admin-promo-list">
        {promotions.map((item) => (
          <AdminPromotionCard
            key={item.id}
            item={item}
            onEdit={onEdit}
            onArchive={onArchive}
          />
        ))}
      </ul>
    </Card>
  );
}
