import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import '@/styles/features/admin-availability.css';
import { cn } from '@/utils';

import { AdminFieldSkeleton } from './admin-field-skeleton';
import { AdminSectionHeaderSkeleton } from './admin-section-header-skeleton';
import { AdminSkeletonFrame } from './admin-skeleton-frame';

interface AdminAvailabilitySkeletonProps {
  className?: string;
}

/** 1:1 layout skeleton matching AdminAvailabilityView filters, bulk bar, and SKU panel. */
export function AdminAvailabilitySkeleton({
  className,
}: AdminAvailabilitySkeletonProps) {
  return (
    <AdminSkeletonFrame
      className={cn('admin-section admin-avail-section', className)}
    >
      <AdminSectionHeaderSkeleton buttonCount={1} />

      <Skeleton width="min(32rem, 90%)" height="0.875rem" />

      <Card tone="surface" className="admin-avail-filter-card">
        <div className="admin-avail-filter-grid">
          {Array.from({ length: 4 }, (_, idx) => (
            <AdminFieldSkeleton key={idx} labelWidth="5.5rem" />
          ))}
        </div>
      </Card>

      <div className="admin-avail-bulk-bar">
        <div className="admin-avail-bulk-head">
          <div className="admin-avail-bulk-title-wrap admin-skel-stack-sm">
            <Skeleton width="14rem" height="0.9375rem" />
            <Skeleton width="18rem" height="0.8125rem" />
          </div>
          <Skeleton width="11.5rem" height="2.25rem" radius="pill" />
        </div>
      </div>

      <Card tone="surface" className="admin-table-panel">
        <div className="admin-table-scroll">
          <table
            className="admin-table admin-avail-table--owner"
            aria-hidden="true"
          >
            <thead>
              <tr>
                <th className="admin-avail-col-check">
                  <Skeleton width="1.0625rem" height="1.0625rem" radius="sm" />
                </th>
                <th>
                  <Skeleton width="6.5rem" height="0.75rem" />
                </th>
                <th>
                  <Skeleton width="3.5rem" height="0.75rem" />
                </th>
                <th className="admin-avail-col-listed">
                  <Skeleton width="3rem" height="0.75rem" className="mx-auto" />
                </th>
                <th>
                  <Skeleton width="3.5rem" height="0.75rem" />
                </th>
                <th>
                  <Skeleton width="2.5rem" height="0.75rem" />
                </th>
                <th>
                  <Skeleton width="5.5rem" height="0.75rem" />
                </th>
                <th>
                  <Skeleton width="5rem" height="0.75rem" />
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
                  <td className="admin-avail-cell-check">
                    <Skeleton
                      width="1.0625rem"
                      height="1.0625rem"
                      radius="sm"
                    />
                  </td>
                  <td className="admin-table-cell-name">
                    <Skeleton width="12.5rem" height="1rem" />
                  </td>
                  <td className="admin-table-cell-nowrap">
                    <Skeleton width="4.25rem" height="0.8125rem" />
                  </td>
                  <td className="admin-avail-cell-listed">
                    <Skeleton
                      width="1.0625rem"
                      height="1.0625rem"
                      radius="sm"
                      className="mx-auto"
                    />
                  </td>
                  <td className="admin-table-cell-nowrap">
                    <Skeleton width="9.75rem" height="2.25rem" radius="sm" />
                  </td>
                  <td className="admin-table-cell-nowrap">
                    <Skeleton width="5.5rem" height="2.25rem" radius="sm" />
                  </td>
                  <td className="admin-table-cell-nowrap">
                    <Skeleton width="7.5rem" height="2.25rem" radius="sm" />
                  </td>
                  <td className="admin-table-cell-nowrap">
                    <Skeleton width="7.5rem" height="2.25rem" radius="sm" />
                  </td>
                  <td className="admin-table-cell-actions">
                    <div className="admin-table-actions">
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
