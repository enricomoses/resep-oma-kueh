import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import '@/styles/features/admin-testimonials.css';
import { cn } from '@/utils';

import { AdminSectionHeaderSkeleton } from './admin-section-header-skeleton';
import { AdminSkeletonFrame } from './admin-skeleton-frame';

interface AdminTestimonialsSkeletonProps {
  className?: string;
}

/** 1:1 layout skeleton matching AdminTestimonialsView preview card and consent directory. */
export function AdminTestimonialsSkeleton({
  className,
}: AdminTestimonialsSkeletonProps) {
  return (
    <AdminSkeletonFrame
      className={cn('admin-section admin-testi-section', className)}
    >
      <AdminSectionHeaderSkeleton buttonCount={2} />

      <Skeleton width="100%" height="3.25rem" radius="md" />

      <Card tone="surface" className="admin-testi-preview-card">
        <div className="admin-testi-preview-head">
          <Skeleton width="14rem" height="1.125rem" />
          <Skeleton width="9rem" height="0.875rem" />
        </div>
        <div className="admin-skel-preview-grid">
          {Array.from({ length: 3 }, (_, idx) => (
            <div key={idx} className="admin-skel-preview-quote-card">
              <Skeleton width="5rem" height="0.8125rem" />
              <Skeleton width="100%" height="0.875rem" />
              <Skeleton width="85%" height="0.875rem" />
              <Skeleton width="6.5rem" height="0.8125rem" />
            </div>
          ))}
        </div>
      </Card>

      <Card tone="surface" className="admin-table-panel">
        <div className="admin-table-scroll">
          <table className="admin-table admin-testi-table" aria-hidden="true">
            <thead>
              <tr>
                <th className="admin-table-col-order">
                  <Skeleton width="3.25rem" height="0.75rem" />
                </th>
                <th>
                  <Skeleton width="5rem" height="0.75rem" />
                </th>
                <th>
                  <Skeleton width="4.75rem" height="0.75rem" />
                </th>
                <th>
                  <Skeleton width="3.5rem" height="0.75rem" />
                </th>
                <th>
                  <Skeleton width="2.5rem" height="0.75rem" />
                </th>
                <th>
                  <Skeleton width="3.5rem" height="0.75rem" />
                </th>
                <th className="admin-table-th-actions">
                  <Skeleton
                    width="2.5rem"
                    height="0.75rem"
                    className="ml-auto"
                  />
                </th>
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: 4 }, (_, idx) => (
                <tr key={idx}>
                  <td className="admin-table-cell-order">
                    <Skeleton width="1.75rem" height="0.875rem" />
                  </td>
                  <td className="admin-table-cell-name">
                    <Skeleton width="9rem" height="1rem" />
                  </td>
                  <td>
                    <Skeleton width="min(18rem, 90%)" height="0.875rem" />
                  </td>
                  <td className="admin-table-cell-nowrap">
                    <Skeleton width="5.5rem" height="1.375rem" radius="pill" />
                  </td>
                  <td className="admin-table-cell-nowrap">
                    <div className="admin-skel-inline-row">
                      <Skeleton
                        width="0.5rem"
                        height="0.5rem"
                        radius="circle"
                      />
                      <Skeleton width="5.5rem" height="0.8125rem" />
                    </div>
                  </td>
                  <td className="admin-table-cell-nowrap">
                    <div className="admin-skel-inline-row">
                      <Skeleton
                        width="0.5rem"
                        height="0.5rem"
                        radius="circle"
                      />
                      <Skeleton width="3.5rem" height="0.8125rem" />
                    </div>
                  </td>
                  <td className="admin-table-cell-actions">
                    <div className="admin-table-actions">
                      <Skeleton width="2.25rem" height="2.25rem" radius="sm" />
                      <Skeleton width="2.25rem" height="2.25rem" radius="sm" />
                      <Skeleton width="2.25rem" height="2.25rem" radius="sm" />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </AdminSkeletonFrame>
  );
}
