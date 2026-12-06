'use client';

import type { Dispatch, SetStateAction } from 'react';

import { DatePicker } from '@/components/ui/date-picker';
import { FormField } from '@/components/ui/form-field';
import type { SessionFormState } from '@/types/classes';
import { cn } from '@/utils';

interface AdminClassSessionScheduleFieldsProps {
  form: SessionFormState;
  setForm: Dispatch<SetStateAction<SessionFormState>>;
  fieldErrors: Record<string, string[]>;
  className?: string;
}

export function AdminClassSessionScheduleFields({
  form,
  setForm,
  fieldErrors,
  className,
}: AdminClassSessionScheduleFieldsProps) {
  return (
    <div className={cn('admin-classes-modal-group', className)}>
      <h4 className="admin-classes-modal-group-label">Jadwal Sesi (WIB)</h4>
      <div className="admin-form-grid-2">
        <FormField
          id="class-session-starts"
          label="Waktu Mulai (WIB)"
          error={fieldErrors.startsAt?.[0]}
        >
          {(fieldProps) => (
            <DatePicker
              {...fieldProps}
              mode="datetime"
              value={form.startsAtLocal}
              onChange={(event) =>
                setForm((prev) => ({
                  ...prev,
                  startsAtLocal: event.target.value,
                }))
              }
            />
          )}
        </FormField>

        <FormField
          id="class-session-ends"
          label="Waktu Selesai (WIB)"
          error={fieldErrors.endsAt?.[0]}
        >
          {(fieldProps) => (
            <DatePicker
              {...fieldProps}
              mode="datetime"
              value={form.endsAtLocal}
              onChange={(event) =>
                setForm((prev) => ({
                  ...prev,
                  endsAtLocal: event.target.value,
                }))
              }
            />
          )}
        </FormField>
      </div>

      <FormField
        id="class-session-deadline"
        label="Batas Pendaftaran (WIB, Opsional)"
        error={fieldErrors.registrationDeadlineAt?.[0]}
      >
        {(fieldProps) => (
          <DatePicker
            {...fieldProps}
            mode="datetime"
            value={form.deadlineAtLocal}
            onChange={(event) =>
              setForm((prev) => ({
                ...prev,
                deadlineAtLocal: event.target.value,
              }))
            }
          />
        )}
      </FormField>
    </div>
  );
}
