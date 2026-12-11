'use client';

import { RotateCcw } from 'lucide-react';

import { Checkbox } from '@/components/ui/checkbox';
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
  dayError?: string;
  onUpdate: (patch: Partial<BranchHourDayDraft>) => void;
  className?: string;
}

/** Single day row in the weekly operating hours schedule table. */
export function AdminBranchHoursDayRow({
  branchId,
  label,
  day,
  dayError,
  onUpdate,
  className,
}: AdminBranchHoursDayRowProps) {
  const errorId = dayError
    ? `hour-error-${branchId}-${day.dayOfWeek}`
    : undefined;
  const hasSchedule =
    day.isClosed || day.opensAt.trim() !== '' || day.closesAt.trim() !== '';

  return (
    <tr
      className={cn(
        'admin-hours-tr',
        day.isClosed && 'admin-hours-tr--closed',
        className,
      )}
    >
      <th scope="row" className="admin-hours-cell-day">
        <span className="admin-hours-day-name">{label}</span>
      </th>

      <td className="admin-hours-cell-time">
        <div className="admin-hours-time-range">
          <Input
            id={`hour-open-${branchId}-${day.dayOfWeek}`}
            sizeVariant="compact"
            type="text"
            inputMode="numeric"
            placeholder="09:00"
            aria-label={`Buka (${label})`}
            aria-invalid={dayError ? true : undefined}
            aria-describedby={errorId}
            className="admin-hours-time-input"
            value={day.opensAt}
            disabled={day.isClosed}
            onChange={(event) => onUpdate({ opensAt: event.target.value })}
          />
          <span className="admin-hours-time-sep" aria-hidden="true">
            –
          </span>
          <Input
            id={`hour-close-${branchId}-${day.dayOfWeek}`}
            sizeVariant="compact"
            type="text"
            inputMode="numeric"
            placeholder="17:00"
            aria-label={`Tutup (${label})`}
            aria-invalid={dayError ? true : undefined}
            aria-describedby={errorId}
            className="admin-hours-time-input"
            value={day.closesAt}
            disabled={day.isClosed}
            onChange={(event) => onUpdate({ closesAt: event.target.value })}
          />
        </div>
        {dayError ? (
          <p id={errorId} className="admin-hours-row-error" role="alert">
            {dayError}
          </p>
        ) : null}
      </td>

      <td className="admin-hours-cell-note">
        <Input
          id={`hour-note-${branchId}-${day.dayOfWeek}`}
          sizeVariant="compact"
          type="text"
          placeholder="Catatan opsional"
          aria-label={`Catatan (${label})`}
          value={day.note}
          onChange={(event) => onUpdate({ note: event.target.value })}
        />
      </td>

      <td className="admin-hours-cell-closed">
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
      </td>

      <td className="admin-hours-cell-action">
        <button
          type="button"
          className="admin-hours-reset-btn"
          disabled={!hasSchedule}
          aria-label={`Kosongkan jam ${label}`}
          title="Kosongkan jam"
          onClick={() =>
            onUpdate({
              isClosed: false,
              opensAt: '',
              closesAt: '',
            })
          }
        >
          <RotateCcw size={15} aria-hidden="true" />
        </button>
      </td>
    </tr>
  );
}
