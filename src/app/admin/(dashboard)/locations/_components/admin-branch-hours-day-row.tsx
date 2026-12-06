'use client';

import { RotateCcw } from 'lucide-react';

import { StatusIndicator } from '@/components/common/status/status-indicator';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { cn } from '@/utils';

export interface BranchHourDayDraft {
  dayOfWeek: number;
  isClosed: boolean;
  opensAt: string;
  closesAt: string;
  note: string;
}

interface AdminBranchHoursDayRowProps {
  branchId: string;
  label: string;
  day: BranchHourDayDraft;
  preview: string;
  dayError?: string;
  onUpdate: (patch: Partial<BranchHourDayDraft>) => void;
  className?: string;
}

export function AdminBranchHoursDayRow({
  branchId,
  label,
  day,
  preview,
  dayError,
  onUpdate,
  className,
}: AdminBranchHoursDayRowProps) {
  const previewTone = day.isClosed
    ? 'neutral'
    : day.opensAt.trim() && day.closesAt.trim()
      ? 'success'
      : 'accent';

  return (
    <li className={cn('admin-hours-row', className)}>
      <div className="admin-hours-day-header">
        <span className="admin-hours-day-name">{label}</span>
        <StatusIndicator tone={previewTone} label={preview} />
      </div>

      <div className="admin-hours-controls">
        <Checkbox
          label="Tutup"
          checked={day.isClosed}
          onChange={(event) => {
            const checked = event.target.checked;
            onUpdate({
              isClosed: checked,
              opensAt: checked ? '' : day.opensAt,
              closesAt: checked ? '' : day.closesAt,
            });
          }}
        />

        <FormField
          id={`hour-open-${branchId}-${day.dayOfWeek}`}
          label={`Buka (${label})`}
          error={dayError}
        >
          {(fieldProps) => (
            <Input
              {...fieldProps}
              sizeVariant="compact"
              type="text"
              inputMode="numeric"
              placeholder="09:00"
              value={day.opensAt}
              disabled={day.isClosed}
              onChange={(event) => onUpdate({ opensAt: event.target.value })}
            />
          )}
        </FormField>

        <FormField
          id={`hour-close-${branchId}-${day.dayOfWeek}`}
          label={`Tutup (${label})`}
        >
          {(fieldProps) => (
            <Input
              {...fieldProps}
              sizeVariant="compact"
              type="text"
              inputMode="numeric"
              placeholder="17:00"
              value={day.closesAt}
              disabled={day.isClosed}
              onChange={(event) => onUpdate({ closesAt: event.target.value })}
            />
          )}
        </FormField>

        <FormField
          id={`hour-note-${branchId}-${day.dayOfWeek}`}
          label={`Catatan (${label})`}
        >
          {(fieldProps) => (
            <Input
              {...fieldProps}
              sizeVariant="compact"
              type="text"
              placeholder="Opsional, mis. Jam pickup"
              value={day.note}
              onChange={(event) => onUpdate({ note: event.target.value })}
            />
          )}
        </FormField>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() =>
            onUpdate({
              isClosed: false,
              opensAt: '',
              closesAt: '',
            })
          }
        >
          <RotateCcw size={14} aria-hidden="true" />
          <span>Belum Konfirmasi</span>
        </Button>
      </div>
    </li>
  );
}
