import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import '@/styles/features/admin-products.css';
import { cn } from '@/utils';

import { AdminSectionHeaderSkeleton } from './admin-section-header-skeleton';
import { AdminSkeletonFrame } from './admin-skeleton-frame';

interface AdminProductsSkeletonProps {
  className?: string;
}

/** 1:1 layout skeleton matching AdminProductsView filter bar, aligned directory, and pagination. */
export function AdminProductsSkeleton({
  className,
}: AdminProductsSkeletonProps) {
  return (
    <AdminSkeletonFrame
      className={cn('admin-section admin-prod-section', className)}
    >
      <AdminSectionHeaderSkeleton buttonCount={3} />

      <Card tone="surface" className="admin-prod-filter-card">
        <div className="admin-prod-filter-grid">
          <div className="admin-skel-field">
            <Skeleton width="5.5rem" height="0.8125rem" />
            <Skeleton width="100%" height="2.5rem" radius="md" />
          </div>
          <div className="admin-skel-field">
            <Skeleton width="3.5rem" height="0.8125rem" />
            <Skeleton width="100%" height="2.5rem" radius="md" />
          </div>
          <div className="admin-skel-field">
            <Skeleton width="4.5rem" height="0.8125rem" />
            <Skeleton width="100%" height="2.5rem" radius="md" />
          </div>
        </div>
      </Card>

      <Card tone="surface" className="admin-table-panel">
        <div className="admin-table-scroll">
          <table className="admin-table admin-prod-table" aria-hidden="true">
            <thead>
              <tr>
                <th className="admin-table-col-order">
                  <Skeleton width="3.25rem" height="0.75rem" />
                </th>
                <th>
                  <Skeleton width="4rem" height="0.75rem" />
                </th>
                <th>
                  <Skeleton width="2.5rem" height="0.75rem" />
                </th>
                <th>
                  <Skeleton width="3.5rem" height="0.75rem" />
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
                    <Skeleton width="11rem" height="1rem" />
                  </td>
                  <td className="admin-table-cell-nowrap">
                    <Skeleton width="7.5rem" height="0.875rem" />
                  </td>
                  <td className="admin-table-cell-nowrap">
                    <div className="admin-skel-inline-row">
                      <Skeleton
                        width="0.5rem"
                        height="0.5rem"
                        radius="circle"
                      />
                      <Skeleton width="4.5rem" height="0.8125rem" />
                    </div>
                  </td>
                  <td className="admin-table-cell-nowrap">
                    <Skeleton width="4.25rem" height="0.8125rem" />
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

        <div className="admin-prod-pagination">
          <Skeleton width="13rem" height="0.875rem" />
          <div className="admin-inline-actions">
            <Skeleton width="6rem" height="2.25rem" radius="pill" />
            <Skeleton width="5.5rem" height="2.25rem" radius="pill" />
          </div>
        </div>
      </Card>
    </AdminSkeletonFrame>
  );
}
