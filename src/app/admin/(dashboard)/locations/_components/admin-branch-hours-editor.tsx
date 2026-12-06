'use client';

import { Clock } from 'lucide-react';
import { type FormEvent, useState } from 'react';

import { AdminSectionHeader } from '@/app/admin/(dashboard)/_components/admin-section-header';
import { StatusIndicator } from '@/components/common/status/status-indicator';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Feedback } from '@/components/ui/feedback';
import {
  ADMIN_CATALOG_COPY,
  ADMIN_DAY_OF_WEEK_LABELS,
} from '@/constants/admin-catalog.constant';
import type {
  AdminBranchItem,
  ReplaceBranchHoursInput,
} from '@/types/admin-catalog';
import { cn } from '@/utils';
import { validateWeeklyHoursIntervals } from '@/utils/admin-branches';
import { replaceBranchHoursSchema } from '@/validations/admin-catalog.schema';

import {
  AdminBranchHoursDayRow,
  type BranchHourDayDraft as DayDraft,
} from './admin-branch-hours-day-row';

interface AdminBranchHoursEditorProps {
  branch: AdminBranchItem;
  isPending: boolean;
  serverError: string | null;
  onSaveHours: (payload: ReplaceBranchHoursInput) => Promise<void>;
  className?: string;
}

function buildInitialDays(branch: AdminBranchItem): DayDraft[] {
  const byDay = new Map(branch.hours.map((item) => [item.dayOfWeek, item]));
  return ADMIN_DAY_OF_WEEK_LABELS.map((_, dayOfWeek) => {
    const existing = byDay.get(dayOfWeek);
    return {
      dayOfWeek,
      isClosed: existing?.isClosed ?? false,
      opensAt: existing?.opensAt ?? '',
      closesAt: existing?.closesAt ?? '',
      note: existing?.note ?? '',
    };
  });
}

function resolveDayPreview(day: DayDraft): string {
  if (day.isClosed) {
    return 'Tutup';
  }
  if (!day.opensAt.trim() && !day.closesAt.trim()) {
    return 'Sesuai konfirmasi';
  }
  if (day.opensAt.trim() && day.closesAt.trim()) {
    return `${day.opensAt.trim()} – ${day.closesAt.trim()}`;
  }
  return 'Belum lengkap';
}

export function AdminBranchHoursEditor({
  branch,
  isPending,
  serverError,
  onSaveHours,
  className,
}: AdminBranchHoursEditorProps) {
  const [days, setDays] = useState<DayDraft[]>(() => buildInitialDays(branch));
  const [validationError, setValidationError] = useState<string | null>(null);
  const [dayErrors, setDayErrors] = useState<Record<number, string>>({});

  function updateDay(dayOfWeek: number, patch: Partial<DayDraft>) {
    setDays((prev) =>
      prev.map((item) =>
        item.dayOfWeek === dayOfWeek ? { ...item, ...patch } : item,
      ),
    );
    setDayErrors((prev) => {
      if (!(dayOfWeek in prev)) {
        return prev;
      }
      const next = { ...prev };
      delete next[dayOfWeek];
      return next;
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setValidationError(null);
    setDayErrors({});

    const normalizedPayload: ReplaceBranchHoursInput = {
      expectedUpdatedAt: branch.updatedAt,
      hours: days.map((item) => ({
        dayOfWeek: item.dayOfWeek,
        isClosed: item.isClosed,
        opensAt: item.isClosed ? null : item.opensAt.trim() || null,
        closesAt: item.isClosed ? null : item.closesAt.trim() || null,
        note: item.note.trim() ? item.note.trim() : null,
      })),
    };

    const issues = validateWeeklyHoursIntervals(normalizedPayload.hours);
    if (issues.length > 0) {
      const nextErrors: Record<number, string> = {};
      for (const issue of issues) {
        if (issue.dayOfWeek === null) {
          continue;
        }
        if (issue.code === 'invalid_closed_hours') {
          nextErrors[issue.dayOfWeek] =
            ADMIN_CATALOG_COPY.LOCATIONS.ERRORS.INVALID_CLOSED_HOURS;
        } else if (issue.code === 'incomplete_hours') {
          nextErrors[issue.dayOfWeek] =
            ADMIN_CATALOG_COPY.LOCATIONS.ERRORS.INCOMPLETE_HOURS;
        } else if (issue.code === 'invalid_overnight_range') {
          nextErrors[issue.dayOfWeek] =
            ADMIN_CATALOG_COPY.LOCATIONS.ERRORS.INVALID_OVERNIGHT_RANGE;
        } else if (issue.code === 'invalid_time_format') {
          nextErrors[issue.dayOfWeek] =
            'Gunakan format jam HH:MM (mis. 09:00).';
        }
      }
      setDayErrors(nextErrors);
      setValidationError(
        Object.values(nextErrors)[0] ??
          'Periksa kembali jadwal operasional 7 hari.',
      );
      return;
    }

    const parsed = replaceBranchHoursSchema.safeParse(normalizedPayload);
    if (!parsed.success) {
      setValidationError(
        parsed.error.issues[0]?.message ??
          'Format jadwal operasional tidak valid.',
      );
      return;
    }

    await onSaveHours(parsed.data);
  }

  return (
    <Card tone="surface" className={cn('admin-locations-panel', className)}>
      <AdminSectionHeader
        headingAs="h3"
        titleClassName="admin-loc-panel-title"
        title={
          <>
            <Clock size={18} aria-hidden="true" />
            <span>Jam Operasional Mingguan ({branch.name})</span>
          </>
        }
        description={ADMIN_CATALOG_COPY.LOCATIONS.UNKNOWN_HOURS_HINT}
        actions={
          <StatusIndicator
            tone={branch.readiness.hasVerifiedHours ? 'success' : 'neutral'}
            label={
              branch.readiness.hasVerifiedHours
                ? 'Sebagian/Semua Hari Terisi'
                : 'Belum Dikonfirmasi'
            }
          />
        }
      />

      {validationError ? (
        <Feedback tone="error" title={validationError} announce />
      ) : null}

      {serverError ? (
        <Feedback tone="error" title={serverError} announce />
      ) : null}

      <form
        onSubmit={(event) => void handleSubmit(event)}
        className="admin-hours-form"
      >
        <ul className="admin-hours-list">
          {days.map((day) => (
            <AdminBranchHoursDayRow
              key={day.dayOfWeek}
              branchId={branch.id}
              label={ADMIN_DAY_OF_WEEK_LABELS[day.dayOfWeek] ?? ''}
              day={day}
              preview={resolveDayPreview(day)}
              dayError={dayErrors[day.dayOfWeek]}
              onUpdate={(patch) => updateDay(day.dayOfWeek, patch)}
            />
          ))}
        </ul>

        <div className="admin-loc-form-footer">
          <Button
            type="submit"
            variant="primary"
            size="sm"
            loading={isPending}
            loadingLabel="Menyimpan jam operasional..."
          >
            <span>Simpan Jam Mingguan</span>
          </Button>
        </div>
      </form>
    </Card>
  );
}
