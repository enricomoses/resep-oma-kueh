'use client';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import type { AdminCategoryItem } from '@/types/admin-catalog';
import { cn } from '@/utils';

import { AdminCategoryCard } from './admin-category-card';

interface AdminCategoryListPanelProps {
  items: readonly AdminCategoryItem[];
  isPublishing: boolean;
  onEdit: (category: AdminCategoryItem) => void;
  onQuickPublish: (category: AdminCategoryItem) => void;
  onRequestArchive: (category: AdminCategoryItem) => void;
  onResetFilters: () => void;
  className?: string;
}

export function AdminCategoryListPanel({
  items,
  isPublishing,
  onEdit,
  onQuickPublish,
  onRequestArchive,
  onResetFilters,
  className,
}: AdminCategoryListPanelProps) {
  return (
    <Card tone="surface" className={cn('admin-cat-panel', className)}>
      {items.length === 0 ? (
        <div className="admin-cat-filter-empty">
          <p className="admin-row-meta">
            Tidak ada kategori yang sesuai dengan filter atau pencarian.
          </p>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={onResetFilters}
          >
            Reset filter
          </Button>
        </div>
      ) : (
        <>
          <div className="admin-cat-list-head" aria-hidden="true">
            <span>Kategori</span>
            <span>Status</span>
            <span>Urutan</span>
            <span>Referensi</span>
            <span>Aksi</span>
          </div>
          <ul className="admin-cat-list">
            {items.map((category) => (
              <AdminCategoryCard
                key={category.id}
                category={category}
                isPublishing={isPublishing}
                onEdit={onEdit}
                onQuickPublish={onQuickPublish}
                onRequestArchive={onRequestArchive}
              />
            ))}
          </ul>
        </>
      )}
    </Card>
  );
}
