'use client';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import type { AdminCategoryItem } from '@/types/admin-catalog';
import { cn } from '@/utils';

import { AdminCategoryRow } from './admin-category-row';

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
    <Card tone="surface" className={cn('admin-table-panel', className)}>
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
        <div
          className="admin-table-scroll"
          role="region"
          aria-label="Tabel daftar kategori menu"
          tabIndex={0}
        >
          <table className="admin-table admin-cat-table">
            <caption className="admin-sr-only">Daftar kategori menu</caption>
            <thead>
              <tr>
                <th scope="col" className="admin-table-col-order">
                  Urutan
                </th>
                <th scope="col">Kategori</th>
                <th scope="col">Status</th>
                <th scope="col">Referensi</th>
                <th scope="col" className="admin-table-th-actions">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody>
              {items.map((category) => (
                <AdminCategoryRow
                  key={category.id}
                  category={category}
                  isPublishing={isPublishing}
                  onEdit={onEdit}
                  onQuickPublish={onQuickPublish}
                  onRequestArchive={onRequestArchive}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
