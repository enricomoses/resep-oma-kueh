import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import '@/styles/features/admin-faqs.css';
import { cn } from '@/utils';

import { AdminSectionHeaderSkeleton } from './admin-section-header-skeleton';
import { AdminSkeletonFrame } from './admin-skeleton-frame';

interface AdminFaqsSkeletonProps {
  className?: string;
}

/** 1:1 layout skeleton matching AdminFaqsView toolbar and unified Q&A panel. */
export function AdminFaqsSkeleton({ className }: AdminFaqsSkeletonProps) {
  return (
    <AdminSkeletonFrame
      className={cn('admin-section admin-faq-section', className)}
    >
      <AdminSectionHeaderSkeleton buttonCount={2} />

      <Card tone="surface" className="admin-faq-toolbar">
        <div className="admin-skel-field">
          <Skeleton width="4.5rem" height="0.8125rem" />
          <Skeleton width="100%" height="2.5rem" radius="md" />
        </div>
        <div className="admin-skel-field">
          <Skeleton width="5rem" height="0.8125rem" />
          <Skeleton width="100%" height="2.5rem" radius="md" />
        </div>
      </Card>

      <Card tone="surface" className="admin-table-panel">
        <div className="admin-table-scroll">
          <table className="admin-table admin-faq-table" aria-hidden="true">
            <thead>
              <tr>
                <th className="admin-table-col-order">
                  <Skeleton width="3.25rem" height="0.75rem" />
                </th>
                <th>
                  <Skeleton width="5.5rem" height="0.75rem" />
                </th>
                <th>
                  <Skeleton width="4.5rem" height="0.75rem" />
                </th>
                <th>
                  <Skeleton width="4.25rem" height="0.75rem" />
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
              {Array.from({ length: 5 }, (_, idx) => (
                <tr key={idx}>
                  <td className="admin-table-cell-order">
                    <Skeleton width="1.75rem" height="0.875rem" />
                  </td>
                  <td className="admin-table-cell-name">
                    <Skeleton width="min(16rem, 90%)" height="1rem" />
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
                      <Skeleton width="5.25rem" height="0.8125rem" />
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
