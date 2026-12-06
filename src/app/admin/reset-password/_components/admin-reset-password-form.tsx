'use client';

import type { FormEventHandler } from 'react';
import type { FieldErrors, UseFormRegister } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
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
  return (
    <form
      className={cn('admin-auth-form', className)}
      onSubmit={onSubmit}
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
          <Input
            {...fieldProps}
            type="password"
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
          <Input
            {...fieldProps}
            type="password"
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
  );
}
