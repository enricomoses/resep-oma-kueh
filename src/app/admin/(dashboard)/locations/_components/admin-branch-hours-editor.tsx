'use client';

import { type FormEvent, useState } from 'react';

import { ConfirmDialog } from '@/components/common/feedback/confirm-dialog';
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
  const [pendingPayload, setPendingPayload] =
    useState<ReplaceBranchHoursInput | null>(null);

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

    setPendingPayload(parsed.data);
  }

  async function handleConfirmSave() {
    if (!pendingPayload) return;
    const payload = pendingPayload;
    await onSaveHours(payload);
    setPendingPayload(null);
  }

  return (
    <Card tone="surface" className={cn('admin-loc-hours-card', className)}>
      <header className="admin-loc-card-header">
        <div className="admin-loc-card-heading">
          <h3 className="admin-loc-card-title">
            Jam Operasional {branch.name}
          </h3>
        </div>
        <StatusIndicator
          tone={branch.readiness.hasVerifiedHours ? 'success' : 'neutral'}
          label={
            branch.readiness.hasVerifiedHours
              ? 'Terjadwal'
              : 'Belum Dikonfirmasi'
          }
        />
      </header>

      {validationError || serverError ? (
        <div className="admin-loc-card-alerts">
          {validationError ? (
            <Feedback tone="error" title={validationError} announce />
          ) : null}
          {serverError ? (
            <Feedback tone="error" title={serverError} announce />
          ) : null}
        </div>
      ) : null}

      <form
        onSubmit={(event) => void handleSubmit(event)}
        className="admin-loc-hours-form"
      >
        <table className="admin-hours-table">
          <thead>
            <tr>
              <th scope="col" className="admin-hours-col-day">
                Hari
              </th>
              <th scope="col" className="admin-hours-col-time">
                Jam Buka – Tutup
              </th>
              <th scope="col" className="admin-hours-col-note">
                Catatan
              </th>
              <th scope="col" className="admin-hours-col-closed">
                Status
              </th>
              <th scope="col" className="admin-hours-col-action">
                <span className="sr-only">Aksi</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {days.map((day) => (
              <AdminBranchHoursDayRow
                key={day.dayOfWeek}
                branchId={branch.id}
                label={ADMIN_DAY_OF_WEEK_LABELS[day.dayOfWeek] ?? ''}
                day={day}
                dayError={dayErrors[day.dayOfWeek]}
                onUpdate={(patch) => updateDay(day.dayOfWeek, patch)}
              />
            ))}
          </tbody>
        </table>

        <div className="admin-loc-card-footer admin-loc-card-footer--split">
          <p className="admin-hours-footer-note">
            Kosong = tampil &ldquo;Sesuai konfirmasi&rdquo;
          </p>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            loading={isPending}
            loadingLabel="Menyimpan..."
          >
            <span>Simpan</span>
          </Button>
        </div>
      </form>

      <ConfirmDialog
        open={pendingPayload !== null}
        onOpenChange={(open) => {
          if (!open && !isPending) {
            setPendingPayload(null);
          }
        }}
        title="Simpan jam operasional?"
        description={`Jadwal operasional 7 hari cabang ${branch.name} akan langsung diperbarui.`}
        confirmLabel="Ya, Simpan"
        loadingLabel="Menyimpan..."
        isLoading={isPending}
        onConfirm={() => void handleConfirmSave()}
      />
    </Card>
  );
}
