'use client';

import { Card } from '@/components/ui/card';
import type { AdminFaqItem } from '@/types/admin-cms';
import { cn } from '@/utils';

import { AdminFaqRow } from './admin-faq-row';

interface AdminFaqTableProps {
  items: readonly AdminFaqItem[];
  onViewDetail: (item: AdminFaqItem) => void;
  onEdit: (item: AdminFaqItem) => void;
  onPublish: (item: AdminFaqItem) => void;
  onArchive: (item: AdminFaqItem) => void;
  className?: string;
}

/** Compact scrollable data table for managing public FAQ items. */
export function AdminFaqTable({
  items,
  onViewDetail,
  onEdit,
  onPublish,
  onArchive,
  className,
}: AdminFaqTableProps) {
  return (
    <Card tone="surface" className={cn('admin-table-panel', className)}>
      <div
        className="admin-table-scroll"
        role="region"
        aria-label="Tabel daftar FAQ publik"
        tabIndex={0}
      >
        <table className="admin-table admin-faq-table">
          <caption className="admin-sr-only">Daftar FAQ publik</caption>
          <thead>
            <tr>
              <th scope="col" className="admin-table-col-order">
                Urutan
              </th>
              <th scope="col">Pertanyaan</th>
              <th scope="col">Jawaban</th>
              <th scope="col">Kategori</th>
              <th scope="col">Status</th>
              <th scope="col" className="admin-table-th-actions">
                Aksi
              </th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <AdminFaqRow
                key={item.id}
                item={item}
                onViewDetail={onViewDetail}
                onEdit={onEdit}
                onPublish={onPublish}
                onArchive={onArchive}
              />
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
