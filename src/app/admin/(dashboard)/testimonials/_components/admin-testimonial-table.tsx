'use client';

import { Card } from '@/components/ui/card';
import type { AdminTestimonialItem } from '@/types/admin-cms';
import { cn } from '@/utils';

import { AdminTestimonialRow } from './admin-testimonial-row';

interface AdminTestimonialTableProps {
  items: readonly AdminTestimonialItem[];
  onViewDetail: (item: AdminTestimonialItem) => void;
  onEdit: (item: AdminTestimonialItem) => void;
  onPublish: (item: AdminTestimonialItem) => void;
  onArchive: (item: AdminTestimonialItem) => void;
  className?: string;
}

/** Compact scrollable data table for managing testimonials and consent records. */
export function AdminTestimonialTable({
  items,
  onViewDetail,
  onEdit,
  onPublish,
  onArchive,
  className,
}: AdminTestimonialTableProps) {
  return (
    <Card tone="surface" className={cn('admin-table-panel', className)}>
      <div
        className="admin-table-scroll"
        role="region"
        aria-label="Tabel daftar testimoni dan izin publikasi"
        tabIndex={0}
      >
        <table className="admin-table admin-testi-table">
          <caption className="admin-sr-only">
            Daftar testimoni pelanggan dan status izin publikasi
          </caption>
          <thead>
            <tr>
              <th scope="col" className="admin-table-col-order">
                Urutan
              </th>
              <th scope="col">Pelanggan</th>
              <th scope="col">Testimoni</th>
              <th scope="col">Rating</th>
              <th scope="col">Izin</th>
              <th scope="col">Status</th>
              <th scope="col" className="admin-table-th-actions">
                Aksi
              </th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <AdminTestimonialRow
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
