'use client';

import { FormField } from '@/components/ui/form-field';
import { Select } from '@/components/ui/select';
import type {
  AdminClassBranchOption,
  AdminClassProgramItem,
} from '@/types/classes';
import { cn } from '@/utils';

interface AdminClassSessionFilterBarProps {
  isOwner: boolean;
  isBranchLocked: boolean;
  branches: readonly AdminClassBranchOption[];
  programs: readonly AdminClassProgramItem[];
  filterBranchId: string;
  onChangeFilterBranchId: (branchId: string) => void;
  filterProgramId: string;
  onChangeFilterProgramId: (programId: string) => void;
  className?: string;
}

export function AdminClassSessionFilterBar({
  isOwner,
  isBranchLocked,
  branches,
  programs,
  filterBranchId,
  onChangeFilterBranchId,
  filterProgramId,
  onChangeFilterProgramId,
  className,
}: AdminClassSessionFilterBarProps) {
  return (
    <div className={cn('admin-form-grid-2', className)}>
      <FormField id="session-filter-branch" label="Filter Cabang">
        {(fieldProps) => (
          <Select
            {...fieldProps}
            sizeVariant="compact"
            value={filterBranchId}
            disabled={isBranchLocked}
            onChange={(event) => onChangeFilterBranchId(event.target.value)}
          >
            {isOwner ? <option value="">Semua Cabang</option> : null}
            {branches.map((branch) => (
              <option key={branch.id} value={branch.id}>
                {branch.name}
                {!branch.isActive ? ' (Nonaktif)' : ''}
              </option>
            ))}
          </Select>
        )}
      </FormField>

      <FormField id="session-filter-program" label="Filter Program Kelas">
        {(fieldProps) => (
          <Select
            {...fieldProps}
            sizeVariant="compact"
            value={filterProgramId}
            onChange={(event) => onChangeFilterProgramId(event.target.value)}
          >
            <option value="">Semua Program</option>
            {programs.map((program) => (
              <option key={program.id} value={program.id}>
                {program.title}
              </option>
            ))}
          </Select>
        )}
      </FormField>
    </div>
  );
}
