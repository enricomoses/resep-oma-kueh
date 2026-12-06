'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { KeyRound } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { AdminAuthShell } from '@/app/admin/_components/admin-auth-shell';
import { ActionLink } from '@/components/ui/action-link';
import { Feedback } from '@/components/ui/feedback';
import { AUTH_COPY } from '@/constants/auth.constant';
import { ROUTES } from '@/constants/routes.constant';
import { useUpdatePassword } from '@/hooks/queries/use-admin-auth';
import { ApiClientError } from '@/lib/errors';
import { notifyError, notifySuccess } from '@/lib/toast';
import type {
  AdminSessionProfile,
  AuthErrorReason,
  UpdatePasswordFormValues,
} from '@/types/auth';
import { updatePasswordFormSchema } from '@/validations/auth.schema';

import { AdminResetPasswordForm } from './admin-reset-password-form';

interface AdminResetPasswordViewProps {
  hasValidRecoverySession: boolean;
  errorReason?: AuthErrorReason | null;
  profile?: AdminSessionProfile | null;
  className?: string;
}

export function AdminResetPasswordView({
  hasValidRecoverySession,
  errorReason,
  profile,
  className,
}: AdminResetPasswordViewProps) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const updateMutation = useUpdatePassword();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<UpdatePasswordFormValues>({
    resolver: zodResolver(updatePasswordFormSchema),
    defaultValues: { password: '', confirmPassword: '' },
  });

  const invalidBanner = errorReason
    ? AUTH_COPY.LOGIN_ERROR_BANNERS[errorReason]
    : {
        title: AUTH_COPY.RECOVERY_REQUIRED_TITLE,
        body: AUTH_COPY.RECOVERY_REQUIRED_BODY,
      };

  async function onSubmit(values: UpdatePasswordFormValues) {
    setServerError(null);
    try {
      const result = await updateMutation.mutateAsync({
        password: values.password,
      });
      notifySuccess(AUTH_COPY.UPDATE_PASSWORD_SUCCESS, {
        toastId: 'admin-password-updated',
      });
      router.replace(result.data.redirectTo);
      router.refresh();
    } catch (err) {
      if (err instanceof ApiClientError) {
        if (err.fieldErrors?.password?.[0]) {
          setError('password', { message: err.fieldErrors.password[0] });
        }
        setServerError(err.message);
        notifyError(err.message, { toastId: 'admin-password-error' });
        return;
      }
      setServerError(AUTH_COPY.ERROR_RECOVERY_SESSION);
      notifyError(AUTH_COPY.ERROR_RECOVERY_SESSION, {
        toastId: 'admin-password-error',
      });
    }
  }

  return (
    <AdminAuthShell
      backHref={ROUTES.ADMIN_LOGIN}
      backLabel={AUTH_COPY.BACK_TO_LOGIN}
      icon={<KeyRound size={22} />}
      title={AUTH_COPY.RESET_PAGE_HEADING}
      subtitle={AUTH_COPY.RESET_PAGE_SUBTITLE}
      className={className}
    >
      {!hasValidRecoverySession ? (
        <div className="admin-auth-invalid-block">
          <Feedback tone="error" title={invalidBanner.title} announce>
            <p>{invalidBanner.body}</p>
          </Feedback>
          <ActionLink href={ROUTES.ADMIN_LOGIN} variant="primary">
            {AUTH_COPY.BACK_TO_LOGIN}
          </ActionLink>
        </div>
      ) : (
        <>
          {profile ? (
            <p className="admin-auth-identity-note">
              Akun terverifikasi: <strong>{profile.displayName}</strong>
              {profile.email ? ` (${profile.email})` : ''}
            </p>
          ) : null}

          {serverError ? (
            <Feedback tone="error" title={serverError} announce />
          ) : null}

          <AdminResetPasswordForm
            register={register}
            errors={errors}
            isSubmitting={isSubmitting || updateMutation.isPending}
            onSubmit={handleSubmit(onSubmit)}
          />
        </>
      )}
    </AdminAuthShell>
  );
}
