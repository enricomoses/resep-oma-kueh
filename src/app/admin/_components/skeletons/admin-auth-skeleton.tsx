import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import '@/styles/layouts/admin-auth.css';
import { cn } from '@/utils';

import { AdminSkeletonFrame } from './admin-skeleton-frame';

interface AdminAuthSkeletonProps {
  className?: string;
}

/** Mirrors AdminLoginView / AdminResetPasswordView centered auth card. */
export function AdminAuthSkeleton({ className }: AdminAuthSkeletonProps) {
  return (
    <AdminSkeletonFrame className={cn('admin-auth-page', className)}>
      <div className="admin-auth-topbar">
        <Skeleton width="8.5rem" height="2rem" radius="pill" />
      </div>

      <div className="admin-auth-center">
        <div className="admin-auth-container">
          <Card tone="surface" className="admin-auth-card">
            <div className="admin-auth-header">
              <Skeleton width="3.5rem" height="4.25rem" radius="md" />
              <Skeleton width="9rem" height="1.625rem" />
            </div>

            <div className="admin-auth-form">
              <div className="admin-skel-field">
                <Skeleton width="4rem" height="0.8125rem" />
                <Skeleton width="100%" height="3rem" radius="md" />
              </div>
              <div className="admin-skel-field">
                <Skeleton width="5.5rem" height="0.8125rem" />
                <Skeleton width="100%" height="3rem" radius="md" />
              </div>

              <div className="admin-auth-actions">
                <Skeleton width="100%" height="2.75rem" radius="pill" />
                <Skeleton width="7.5rem" height="1rem" />
              </div>
            </div>
          </Card>
        </div>
      </div>
    </AdminSkeletonFrame>
  );
}
