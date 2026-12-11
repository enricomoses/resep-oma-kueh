'use client';

import { AdminAuthShell } from '@/app/admin/_components/admin-auth-shell';
import { Feedback } from '@/components/ui/feedback';
import { AUTH_COPY } from '@/constants/auth.constant';
import { ROUTES } from '@/constants/routes.constant';
import { useAdminLoginFlow } from '@/hooks/use-admin-login-flow';
import type { AuthErrorReason } from '@/types/auth';

import { AdminLoginForm } from './admin-login-form';
import { AdminResetRequestForm } from './admin-reset-request-form';

interface AdminLoginViewProps {
  nextPath: string;
  initialErrorReason?: AuthErrorReason | null;
  className?: string;
}

/** Admin login & password-reset request view. */
export function AdminLoginView({
  nextPath,
  initialErrorReason,
  className,
}: AdminLoginViewProps) {
  const {
    mode,
    serverError,
    loginForm,
    resetForm,
    isLoginSubmitting,
    isResetSubmitting,
    onSubmitLogin,
    onSubmitReset,
    handleSwitchMode,
  } = useAdminLoginFlow({ nextPath });

  const bannerInfo = initialErrorReason
    ? AUTH_COPY.LOGIN_ERROR_BANNERS[initialErrorReason]
    : null;

  return (
    <AdminAuthShell
      backHref={ROUTES.HOME}
      backLabel={AUTH_COPY.SHELL.BACK_TO_STOREFRONT}
      title={
        mode === 'login'
          ? AUTH_COPY.LOGIN_HEADING
          : AUTH_COPY.RESET_REQUEST_HEADING
      }
      subtitle={mode === 'reset' ? AUTH_COPY.RESET_REQUEST_SUBTITLE : undefined}
      className={className}
    >
      {bannerInfo && mode === 'login' ? (
        <Feedback tone="error" title={bannerInfo.title} announce>
          <p>{bannerInfo.body}</p>
        </Feedback>
      ) : null}

      {serverError ? (
        <Feedback tone="error" title={serverError} announce />
      ) : null}

      {mode === 'login' ? (
        <AdminLoginForm
          form={loginForm}
          isSubmitting={isLoginSubmitting}
          onSubmit={onSubmitLogin}
          onSwitchToReset={() => handleSwitchMode('reset')}
        />
      ) : (
        <AdminResetRequestForm
          form={resetForm}
          isSubmitting={isResetSubmitting}
          onSubmit={onSubmitReset}
          onSwitchToLogin={() => handleSwitchMode('login')}
        />
      )}
    </AdminAuthShell>
  );
}
