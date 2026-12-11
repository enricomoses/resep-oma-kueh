'use client';

import { type FormEvent, type FormEventHandler, useState } from 'react';
import type { FieldErrors, UseFormRegister } from 'react-hook-form';

import { ConfirmDialog } from '@/components/common/feedback/confirm-dialog';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form-field';
import { PasswordInput } from '@/components/ui/password-input';
import { AUTH_COPY } from '@/constants/auth.constant';
import type { UpdatePasswordFormValues } from '@/types/auth';
import { cn } from '@/utils';

interface AdminResetPasswordFormProps {
  register: UseFormRegister<UpdatePasswordFormValues>;
  errors: FieldErrors<UpdatePasswordFormValues>;
  isSubmitting: boolean;
  onSubmit: FormEventHandler<HTMLFormElement>;
  className?: string;
}

export function AdminResetPasswordForm({
  register,
  errors,
  isSubmitting,
  onSubmit,
  className,
}: AdminResetPasswordFormProps) {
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
    <>
      <form
        className={cn('admin-auth-form', className)}
        onSubmit={handleFormSubmit}
        noValidate
      >
        <FormField
          id="admin-new-password"
          label={AUTH_COPY.NEW_PASSWORD_LABEL}
          helper={AUTH_COPY.NEW_PASSWORD_HELPER}
          error={errors.password?.message}
          required
        >
          {(fieldProps) => (
            <PasswordInput
              {...fieldProps}
              autoComplete="new-password"
              {...register('password')}
            />
          )}
        </FormField>

        <FormField
          id="admin-confirm-password"
          label={AUTH_COPY.PASSWORD_CONFIRM_LABEL}
          error={errors.confirmPassword?.message}
          required
        >
          {(fieldProps) => (
            <PasswordInput
              {...fieldProps}
              autoComplete="new-password"
              {...register('confirmPassword')}
            />
          )}
        </FormField>

        <div className="admin-auth-actions">
          <Button
            type="submit"
            loading={isSubmitting}
            loadingLabel={AUTH_COPY.SUBMITTING_UPDATE_PASSWORD}
          >
            {AUTH_COPY.SUBMIT_UPDATE_PASSWORD}
          </Button>
        </div>
      </form>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={(nextOpen) => {
          if (!nextOpen && !isSubmitting) {
            setConfirmOpen(false);
          }
        }}
        title="Simpan kata sandi baru?"
        description="Kata sandi akun admin Anda akan diperbarui dengan kata sandi baru ini."
        confirmLabel="Ya, Simpan"
        loadingLabel={AUTH_COPY.SUBMITTING_UPDATE_PASSWORD}
        isLoading={isSubmitting}
        onConfirm={handleConfirmSave}
      />
    </>
  );
}
