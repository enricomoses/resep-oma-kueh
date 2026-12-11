'use client';

import { CalendarClock } from 'lucide-react';
import {
  type Dispatch,
  type FormEvent,
  type SetStateAction,
  useState,
} from 'react';

import { AdminDialogActions } from '@/app/admin/(dashboard)/_components/admin-dialog-actions';
import { ConfirmDialog } from '@/components/common/feedback/confirm-dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog } from '@/components/ui/dialog';
import { FormField } from '@/components/ui/form-field';
import { Select } from '@/components/ui/select';
import type {
  AdminClassBranchOption,
  AdminClassProgramItem,
  SessionFormState,
} from '@/types/classes';
import { cn, formatIdr } from '@/utils';

import { AdminClassSessionCapacityFields } from './admin-class-session-capacity-fields';
import { AdminClassSessionScheduleFields } from './admin-class-session-schedule-fields';

interface AdminClassSessionFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  form: SessionFormState;
  setForm: Dispatch<SetStateAction<SessionFormState>>;
  isOwner: boolean;
  isBranchLocked: boolean;
  selectablePrograms: AdminClassProgramItem[];
  branches: AdminClassBranchOption[];
  fieldErrors: Record<string, string[]>;
  isBusy: boolean;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  className?: string;
}

export function AdminClassSessionForm({
  open,
  onOpenChange,
  form,
  setForm,
  isOwner,
  isBranchLocked,
  selectablePrograms,
  branches,
  fieldErrors,
  isBusy,
  onSubmit,
  className,
}: AdminClassSessionFormProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);

  function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setConfirmOpen(true);
  }

  function handleConfirmSave() {
    setConfirmOpen(false);
    onSubmit({ preventDefault: () => {} } as FormEvent<HTMLFormElement>);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      className="admin-classes-dialog"
      title={form.id ? 'Edit Sesi Cabang' : 'Tambah Sesi Cabang Baru'}
      description="Semua waktu diinput dalam zona WIB (Asia/Jakarta)."
    >
      <form
        className={cn('admin-classes-modal-form', className)}
        onSubmit={handleFormSubmit}
        noValidate
      >
        <div className="admin-form-grid-2">
          <FormField
            id="class-session-program"
            label="Program Kelas"
            error={fieldErrors.programId?.[0]}
          >
            {(fieldProps) => (
              <Select
                {...fieldProps}
                value={form.programId}
                disabled={Boolean(form.id)}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    programId: event.target.value,
                  }))
                }
              >
                <option value="">Pilih program kelas</option>
                {selectablePrograms.map((program) => (
                  <option key={program.id} value={program.id}>
                    {program.title} ({formatIdr(program.basePriceIdr)})
                  </option>
                ))}
              </Select>
            )}
          </FormField>

          <FormField
            id="class-session-branch"
            label="Cabang Pelaksana"
            error={fieldErrors.branchId?.[0]}
          >
            {(fieldProps) => (
              <Select
                {...fieldProps}
                value={form.branchId}
                disabled={Boolean(form.id) || isBranchLocked}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    branchId: event.target.value,
                  }))
                }
              >
                <option value="">Pilih cabang</option>
                {branches.map((branch) => (
                  <option key={branch.id} value={branch.id}>
                    {branch.name} ({branch.city})
                  </option>
                ))}
              </Select>
            )}
          </FormField>
        </div>

        <AdminClassSessionScheduleFields
          form={form}
          setForm={setForm}
          fieldErrors={fieldErrors}
        />

        <AdminClassSessionCapacityFields
          form={form}
          setForm={setForm}
          isOwner={isOwner}
          fieldErrors={fieldErrors}
        />

        <Checkbox
          label="Buka pendaftaran WhatsApp publik (is_registration_open)"
          checked={form.isRegistrationOpen}
          disabled={form.status !== 'scheduled'}
          onChange={(event) =>
            setForm((prev) => ({
              ...prev,
              isRegistrationOpen: event.target.checked,
            }))
          }
        />

        <AdminDialogActions
          className="admin-classes-modal-footer"
          size="sm"
          onCancel={() => onOpenChange(false)}
          submitLabel="Simpan"
          submitIcon={<CalendarClock size={16} aria-hidden="true" />}
          isSaving={isBusy}
        />
      </form>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={(nextOpen) => {
          if (!nextOpen && !isBusy) {
            setConfirmOpen(false);
          }
        }}
        title="Simpan sesi kelas?"
        description={
          form.id
            ? 'Perubahan jadwal sesi kelas ini akan langsung disimpan.'
            : 'Sesi kelas cabang baru akan disimpan ke jadwal.'
        }
        confirmLabel="Ya, Simpan"
        loadingLabel="Menyimpan..."
        isLoading={isBusy}
        onConfirm={handleConfirmSave}
      />
    </Dialog>
  );
}
