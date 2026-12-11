import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import '@/styles/features/admin-locations.css';
import { cn } from '@/utils';

import { AdminFieldSkeleton } from './admin-field-skeleton';
import { AdminSectionHeaderSkeleton } from './admin-section-header-skeleton';
import { AdminSkeletonFrame } from './admin-skeleton-frame';

interface AdminLocationsSkeletonProps {
  className?: string;
}

/** 1:1 layout skeleton matching AdminLocationsView readiness card, branch tabs, profile, and hours. */
export function AdminLocationsSkeleton({
  className,
}: AdminLocationsSkeletonProps) {
  return (
    <AdminSkeletonFrame
      className={cn('admin-section admin-loc-section', className)}
    >
      <AdminSectionHeaderSkeleton buttonCount={1} />

      <Card tone="surface" className="admin-readiness-card">
        <Skeleton width="12rem" height="1rem" />
        <div className="admin-readiness-notes">
          <Skeleton width="min(26rem, 90%)" height="0.875rem" />
          <Skeleton width="min(28rem, 95%)" height="0.875rem" />
        </div>
        <div className="admin-readiness-branches">
          {[0, 1].map((branchIdx) => (
            <div key={branchIdx} className="admin-readiness-branch">
              <Skeleton width="6rem" height="0.9375rem" />
              <div className="admin-readiness-indicators">
                <Skeleton width="5.5rem" height="0.8125rem" />
                <Skeleton width="6rem" height="0.8125rem" />
                <Skeleton width="7rem" height="0.8125rem" />
              </div>
            </div>
          ))}
        </div>
      </Card>

      <div className="admin-loc-tabs">
        <Skeleton width="11rem" height="2.375rem" radius="sm" />
        <Skeleton width="12.5rem" height="2.375rem" radius="sm" />
      </div>

      <div className="admin-locations-stack">
        <Card tone="surface" className="admin-loc-profile-card">
          <div className="admin-loc-card-header">
            <div className="admin-loc-card-heading">
              <Skeleton width="12rem" height="1.25rem" />
              <Skeleton width="4.5rem" height="1.375rem" radius="sm" />
            </div>
            <Skeleton width="8.5rem" height="0.875rem" />
          </div>

          <div className="admin-loc-profile-form">
            <div className="admin-loc-form-row">
              <Skeleton width="7.5rem" height="0.9375rem" />
              <div className="admin-loc-row-fields">
                <div className="admin-loc-identity-grid">
                  <AdminFieldSkeleton labelWidth="6rem" inputHeight="3rem" />
                  <AdminFieldSkeleton labelWidth="3.5rem" inputHeight="3rem" />
                  <AdminFieldSkeleton labelWidth="3.5rem" inputHeight="3rem" />
                </div>
                <Skeleton width="100%" height="4.5rem" radius="md" />
                <Skeleton width="100%" height="4.5rem" radius="md" />
              </div>
            </div>

            <div className="admin-loc-form-row">
              <Skeleton width="6.5rem" height="0.9375rem" />
              <div className="admin-loc-row-fields">
                <div className="admin-loc-contact-grid">
                  <AdminFieldSkeleton labelWidth="9rem" inputHeight="3rem" />
                  <AdminFieldSkeleton labelWidth="8rem" inputHeight="3rem" />
                </div>
              </div>
            </div>

            <div className="admin-loc-form-row">
              <Skeleton width="8rem" height="0.9375rem" />
              <div className="admin-loc-row-fields">
                <div className="admin-loc-fulfillment-options">
                  <Skeleton width="100%" height="2.75rem" radius="md" />
                  <Skeleton width="100%" height="2.75rem" radius="md" />
                </div>
              </div>
            </div>

            <div className="admin-loc-card-footer">
              <Skeleton width="12.5rem" height="2.5rem" radius="pill" />
            </div>
          </div>
        </Card>

        <Card tone="surface" className="admin-loc-hours-card">
          <div className="admin-loc-card-header">
            <Skeleton width="13rem" height="1.25rem" />
            <Skeleton width="7.5rem" height="0.875rem" />
          </div>

          <table className="admin-hours-table" aria-hidden="true">
            <thead>
              <tr>
                <th className="admin-hours-col-day">
                  <Skeleton width="2.5rem" height="0.75rem" />
                </th>
                <th className="admin-hours-col-time">
                  <Skeleton width="7rem" height="0.75rem" />
                </th>
                <th className="admin-hours-col-note">
                  <Skeleton width="4rem" height="0.75rem" />
                </th>
                <th className="admin-hours-col-closed">
                  <Skeleton width="3rem" height="0.75rem" />
                </th>
                <th className="admin-hours-col-action" />
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: 7 }, (_, dayIdx) => (
                <tr key={dayIdx} className="admin-hours-tr">
                  <th scope="row" className="admin-hours-cell-day">
                    <Skeleton width="4rem" height="0.875rem" />
                  </th>
                  <td className="admin-hours-cell-time">
                    <div className="admin-hours-time-range">
                      <Skeleton width="5.5rem" height="2.375rem" radius="md" />
                      <Skeleton width="5.5rem" height="2.375rem" radius="md" />
                    </div>
                  </td>
                  <td className="admin-hours-cell-note">
                    <Skeleton width="100%" height="2.375rem" radius="md" />
                  </td>
                  <td className="admin-hours-cell-closed">
                    <Skeleton width="4rem" height="1.25rem" />
                  </td>
                  <td className="admin-hours-cell-action" />
                </tr>
              ))}
            </tbody>
          </table>

          <div className="admin-loc-card-footer admin-loc-card-footer--split">
            <Skeleton width="12rem" height="0.875rem" />
            <Skeleton width="10.5rem" height="2.5rem" radius="pill" />
          </div>
        </Card>
      </div>
    </AdminSkeletonFrame>
  );
}
