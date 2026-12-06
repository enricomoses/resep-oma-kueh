'use client';

import type { Dispatch, SetStateAction } from 'react';

import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { CLASS_SESSION_STATUSES } from '@/constants/classes.constant';
import type { ClassSessionStatus, SessionFormState } from '@/types/classes';
import { cn } from '@/utils';

interface AdminClassSessionCapacityFieldsProps {
  form: SessionFormState;
  setForm: Dispatch<SetStateAction<SessionFormState>>;
  isOwner: boolean;
  fieldErrors: Record<string, string[]>;
  className?: string;
}

export function AdminClassSessionCapacityFields({
  form,
  setForm,
  isOwner,
  fieldErrors,
  className,
}: AdminClassSessionCapacityFieldsProps) {
  return (
    <div className={cn('admin-classes-modal-group', className)}>
      <h4 className="admin-classes-modal-group-label">
        Kapasitas, Tarif &amp; Status
      </h4>
      <div className="admin-form-grid-2">
        <FormField
          id="class-session-capacity"
          label="Kapasitas Total"
          error={fieldErrors.capacity?.[0]}
        >
          {(fieldProps) => (
            <Input
              {...fieldProps}
              type="number"
              min={1}
              value={form.capacity}
              onChange={(event) =>
                setForm((prev) => ({
                  ...prev,
                  capacity: event.target.value,
                }))
              }
            />
          )}
        </FormField>

        <FormField
          id="class-session-seats-left"
          label="Sisa Kuota Manual (Opsional)"
          error={fieldErrors.seatsLeft?.[0]}
        >
          {(fieldProps) => (
            <Input
              {...fieldProps}
              type="number"
              min={0}
              placeholder="Kosongkan jika belum pasti"
              value={form.seatsLeft}
              onChange={(event) =>
                setForm((prev) => ({
                  ...prev,
                  seatsLeft: event.target.value,
                }))
              }
            />
          )}
        </FormField>
      </div>

      <div className="admin-form-grid-2">
        <FormField
          id="class-session-price-override"
          label={
            isOwner
              ? 'Override Harga Cabang (IDR, Opsional)'
              : 'Override Harga (Terkunci · Owner Only)'
          }
          error={fieldErrors.priceOverrideIdr?.[0]}
        >
          {(fieldProps) => (
            <Input
              {...fieldProps}
              type="number"
              min={1000}
              step={1000}
              disabled={!isOwner}
              placeholder={
                isOwner
                  ? 'Ikuti harga dasar program'
                  : 'Mengikuti harga dasar / aturan Owner'
              }
              value={form.priceOverrideIdr}
              onChange={(event) =>
                setForm((prev) => ({
                  ...prev,
                  priceOverrideIdr: event.target.value,
                }))
              }
            />
          )}
        </FormField>

        <FormField
          id="class-session-status"
          label="Status Sesi"
          error={fieldErrors.status?.[0]}
        >
          {(fieldProps) => (
            <Select
              {...fieldProps}
              value={form.status}
              onChange={(event) => {
                const nextStatus = event.target.value as ClassSessionStatus;
                setForm((prev) => ({
                  ...prev,
                  status: nextStatus,
                  isRegistrationOpen:
                    nextStatus === 'scheduled'
                      ? prev.isRegistrationOpen
                      : false,
                }));
              }}
            >
              {CLASS_SESSION_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </Select>
          )}
        </FormField>
      </div>
    </div>
  );
}
