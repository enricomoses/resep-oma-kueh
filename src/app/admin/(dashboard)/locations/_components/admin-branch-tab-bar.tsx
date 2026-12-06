'use client';

import type { AdminBranchItem } from '@/types/admin-catalog';
import { cn } from '@/utils';

interface AdminBranchTabBarProps {
  branches: readonly AdminBranchItem[];
  selectedBranchId: string | null;
  onSelectBranch: (branchId: string) => void;
  className?: string;
}

export function AdminBranchTabBar({
  branches,
  selectedBranchId,
  onSelectBranch,
  className,
}: AdminBranchTabBarProps) {
  return (
    <div
      className={cn('admin-loc-tabs', className)}
      role="tablist"
      aria-label="Pilih cabang"
    >
      {branches.map((branch) => {
        const active = selectedBranchId === branch.id;
        return (
          <button
            key={branch.id}
            type="button"
            role="tab"
            aria-selected={active}
            className={cn('admin-loc-tab', active && 'admin-loc-tab--active')}
            onClick={() => onSelectBranch(branch.id)}
          >
            {branch.name} ({branch.city})
          </button>
        );
      })}
    </div>
  );
}
