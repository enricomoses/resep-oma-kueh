import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { AdminShell } from '@/app/admin/(dashboard)/_components/admin-shell';
import { AdminLoginView } from '@/app/admin/login/_components/admin-login-view';
import { AdminResetPasswordView } from '@/app/admin/reset-password/_components/admin-reset-password-view';
import { ADMIN_CATALOG_COPY } from '@/constants/admin-catalog.constant';
import { AUTH_COPY } from '@/constants/auth.constant';
import { QUERY_KEYS } from '@/constants/query-keys.constant';
import { ROUTES } from '@/constants/routes.constant';
import { UI_COPY } from '@/constants/ui.constant';
import { ApiClientError } from '@/lib/errors';
import { ToastProvider } from '@/providers/toast-provider';
import { authService } from '@/services/auth.service';
import type { AdminSessionProfile } from '@/types/auth';

const navigation = vi.hoisted(() => ({
  replace: vi.fn(),
  push: vi.fn(),
  refresh: vi.fn(),
}));

vi.mock('next/navigation', () => ({
  useRouter: () => navigation,
  usePathname: () => '/admin',
}));

const OWNER_PROFILE: AdminSessionProfile = {
  userId: 'f1500000-0000-4000-8000-000000000001',
  email: 'owner@example.invalid',
  displayName: 'Oma Owner',
  role: 'owner',
  branchId: null,
  branchCode: null,
  branchName: null,
};

const STAFF_PROFILE: AdminSessionProfile = {
  userId: 'f1500000-0000-4000-8000-000000000002',
  email: 'staff@example.invalid',
  displayName: 'Admin Surabaya',
  role: 'branch_admin',
  branchId: 'f0400000-0000-4000-8000-000000000001',
  branchCode: 'surabaya',
  branchName: 'Surabaya',
};

function createTestClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  window.localStorage.clear();
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('AdminLoginView', () => {
  it('renders login without public signup and displays error banners for profile/recovery status', () => {
    const client = createTestClient();
    const { rerender } = render(
      <QueryClientProvider client={client}>
        <AdminLoginView
          nextPath={ROUTES.ADMIN}
          initialErrorReason="profile_missing"
        />
      </QueryClientProvider>,
    );

    expect(
      screen.getByText(AUTH_COPY.LOGIN_ERROR_BANNERS.profile_missing.title),
    ).toBeTruthy();
    expect(screen.queryByRole('link', { name: /daftar/i })).toBeNull();

    rerender(
      <QueryClientProvider client={client}>
        <AdminLoginView
          nextPath={ROUTES.ADMIN}
          initialErrorReason="recovery_expired"
        />
      </QueryClientProvider>,
    );

    expect(
      screen.getByText(AUTH_COPY.LOGIN_ERROR_BANNERS.recovery_expired.title),
    ).toBeTruthy();
  });

  it('switches to reset request mode, shows generic confirmation, and wipes previous private cache on account switch', async () => {
    const client = createTestClient();
    const staleKey = [
      ...QUERY_KEYS.ADMIN_ROOT,
      'private-drafts',
      STAFF_PROFILE.userId,
    ];
    client.setQueryData(staleKey, [{ id: 'stale-item' }]);

    vi.spyOn(authService, 'requestPasswordReset').mockResolvedValue({
      ok: true,
      data: {
        accepted: true,
        message: AUTH_COPY.GENERIC_RESET_RESPONSE,
      },
      requestId: 'reset-req-1',
    });

    vi.spyOn(authService, 'login').mockResolvedValue({
      ok: true,
      data: {
        profile: OWNER_PROFILE,
        redirectTo: ROUTES.ADMIN,
      },
      requestId: 'login-req-1',
    });

    render(
      <QueryClientProvider client={client}>
        <ToastProvider>
          <AdminLoginView nextPath={ROUTES.ADMIN} />
        </ToastProvider>
      </QueryClientProvider>,
    );

    fireEvent.click(
      screen.getByRole('button', { name: AUTH_COPY.FORGOT_PASSWORD_TOGGLE }),
    );
    fireEvent.input(screen.getByLabelText(/Email/i), {
      target: { value: 'owner@example.invalid' },
    });
    fireEvent.click(
      screen.getByRole('button', { name: AUTH_COPY.SUBMIT_RESET_REQUEST }),
    );

    await waitFor(() => {
      expect(screen.getByText(AUTH_COPY.GENERIC_RESET_RESPONSE)).toBeTruthy();
    });

    fireEvent.click(
      screen.getByRole('button', { name: AUTH_COPY.BACK_TO_LOGIN }),
    );
    fireEvent.input(screen.getByLabelText(/Email/i), {
      target: { value: 'owner@example.invalid' },
    });
    fireEvent.input(screen.getByLabelText(/^Kata sandi/i), {
      target: { value: 'synthetic-password-123' },
    });
    fireEvent.click(
      screen.getByRole('button', { name: AUTH_COPY.SUBMIT_LOGIN }),
    );

    await waitFor(() => {
      expect(navigation.replace).toHaveBeenCalledWith(ROUTES.ADMIN);
    });

    expect(client.getQueryData(staleKey)).toBeUndefined();
    expect(
      client.getQueryData(
        QUERY_KEYS.ADMIN_SESSION({
          userId: OWNER_PROFILE.userId,
          role: OWNER_PROFILE.role,
          branchId: OWNER_PROFILE.branchId,
        }),
      ),
    ).toEqual(OWNER_PROFILE);
  });

  it('surfaces API 403 error clearly when auth user lacks active admin profile', async () => {
    const client = createTestClient();
    vi.spyOn(authService, 'login').mockRejectedValue(
      new ApiClientError({
        code: 'FORBIDDEN',
        status: 403,
        message: AUTH_COPY.ERROR_PROFILE_FORBIDDEN,
      }),
    );

    render(
      <QueryClientProvider client={client}>
        <ToastProvider>
          <AdminLoginView nextPath={ROUTES.ADMIN} />
        </ToastProvider>
      </QueryClientProvider>,
    );

    fireEvent.input(screen.getByLabelText(/Email/i), {
      target: { value: 'noprofile@example.invalid' },
    });
    fireEvent.input(screen.getByLabelText(/^Kata sandi/i), {
      target: { value: 'synthetic-password-123' },
    });
    fireEvent.click(
      screen.getByRole('button', { name: AUTH_COPY.SUBMIT_LOGIN }),
    );

    await waitFor(() => {
      expect(screen.getByText(AUTH_COPY.ERROR_PROFILE_FORBIDDEN)).toBeTruthy();
    });
  });

  it('toggles password visibility with accessible controls without submitting the form', () => {
    const client = createTestClient();
    const loginSpy = vi.spyOn(authService, 'login');

    render(
      <QueryClientProvider client={client}>
        <AdminLoginView nextPath={ROUTES.ADMIN} />
      </QueryClientProvider>,
    );

    const passwordInput = screen.getByLabelText(
      /^Kata sandi/i,
    ) as HTMLInputElement;
    const toggleButton = screen.getByRole('button', {
      name: UI_COPY.SHOW_PASSWORD,
    });

    expect(passwordInput.type).toBe('password');
    expect(toggleButton.getAttribute('aria-pressed')).toBe('false');
    expect(toggleButton.getAttribute('aria-controls')).toBe(passwordInput.id);

    fireEvent.click(toggleButton);
    expect(passwordInput.type).toBe('text');
    expect(toggleButton.getAttribute('aria-pressed')).toBe('true');
    expect(toggleButton.getAttribute('aria-label')).toBe(UI_COPY.HIDE_PASSWORD);

    fireEvent.click(toggleButton);
    expect(passwordInput.type).toBe('password');
    expect(toggleButton.getAttribute('aria-pressed')).toBe('false');
    expect(loginSpy).not.toHaveBeenCalled();
  });
});

describe('AdminResetPasswordView', () => {
  it('hides password form when recovery session is absent and validates confirmation mismatch when present', async () => {
    const client = createTestClient();
    const { rerender } = render(
      <QueryClientProvider client={client}>
        <AdminResetPasswordView
          hasValidRecoverySession={false}
          errorReason="recovery_expired"
        />
      </QueryClientProvider>,
    );

    expect(
      screen.getByText(AUTH_COPY.LOGIN_ERROR_BANNERS.recovery_expired.title),
    ).toBeTruthy();
    expect(screen.queryByLabelText(/Kata sandi baru/i)).toBeNull();

    const updateSpy = vi
      .spyOn(authService, 'updatePassword')
      .mockResolvedValue({
        ok: true,
        data: { updated: true, redirectTo: ROUTES.ADMIN },
        requestId: 'update-req-1',
      });

    rerender(
      <QueryClientProvider client={client}>
        <AdminResetPasswordView
          hasValidRecoverySession
          profile={OWNER_PROFILE}
        />
      </QueryClientProvider>,
    );

    fireEvent.input(screen.getByLabelText(/^Kata sandi baru/i), {
      target: { value: 'new-strong-password' },
    });
    fireEvent.input(screen.getByLabelText(/Konfirmasi kata sandi baru/i), {
      target: { value: 'mismatch-password' },
    });
    fireEvent.click(
      screen.getByRole('button', { name: AUTH_COPY.SUBMIT_UPDATE_PASSWORD }),
    );
    fireEvent.click(screen.getByRole('button', { name: 'Ya, Simpan' }));

    await waitFor(() => {
      expect(
        screen.getByText(AUTH_COPY.VALIDATION.PASSWORD_MISMATCH),
      ).toBeTruthy();
    });
    expect(updateSpy).not.toHaveBeenCalled();

    fireEvent.input(screen.getByLabelText(/Konfirmasi kata sandi baru/i), {
      target: { value: 'new-strong-password' },
    });
    fireEvent.click(
      screen.getByRole('button', { name: AUTH_COPY.SUBMIT_UPDATE_PASSWORD }),
    );
    fireEvent.click(screen.getByRole('button', { name: 'Ya, Simpan' }));

    await waitFor(() => {
      expect(updateSpy).toHaveBeenCalledWith({
        password: 'new-strong-password',
      });
      expect(navigation.replace).toHaveBeenCalledWith(ROUTES.ADMIN);
    });
  });
});

describe('AdminGuardedShell and private query cache cleanup', () => {
  it('renders identity scope and clears all private admin query keys on logout', async () => {
    const client = createTestClient();
    const sessionKey = QUERY_KEYS.ADMIN_SESSION({
      userId: STAFF_PROFILE.userId,
      role: STAFF_PROFILE.role,
      branchId: STAFF_PROFILE.branchId,
    });
    const privateBranchDataKey = [
      ...QUERY_KEYS.ADMIN_ROOT,
      'offers',
      STAFF_PROFILE.branchId,
    ];
    client.setQueryData(privateBranchDataKey, [{ sku: 'DEMO-1' }]);

    vi.spyOn(authService, 'logout').mockResolvedValue({
      ok: true,
      data: { loggedOut: true },
      requestId: 'logout-req-1',
    });

    render(
      <QueryClientProvider client={client}>
        <AdminShell initialProfile={STAFF_PROFILE} />
      </QueryClientProvider>,
    );

    const sidebar = within(screen.getByLabelText('Sidebar admin'));
    expect(sidebar.getByText('Admin Surabaya')).toBeTruthy();
    expect(sidebar.getByText(/Surabaya \(surabaya\)/i)).toBeTruthy();
    expect(client.getQueryData(sessionKey)).toEqual(STAFF_PROFILE);

    fireEvent.click(
      screen.getByRole('button', { name: AUTH_COPY.SHELL.LOGOUT_BUTTON }),
    );

    await waitFor(() => {
      expect(navigation.replace).toHaveBeenCalledWith(ROUTES.ADMIN_LOGIN);
    });

    expect(client.getQueryData(sessionKey)).toBeUndefined();
    expect(client.getQueryData(privateBranchDataKey)).toBeUndefined();
  });

  it('omits F15 baseline eyebrow, renders admin profile card, and toggles sidebar collapse to icon-only rail', () => {
    const client = createTestClient();

    render(
      <QueryClientProvider client={client}>
        <AdminShell initialProfile={OWNER_PROFILE} />
      </QueryClientProvider>,
    );

    expect(screen.queryByText(/Area Terproteksi/i)).toBeNull();
    expect(screen.queryByText(/F15 Auth Baseline/i)).toBeNull();

    const sidebarEl = screen.getByLabelText('Sidebar admin');
    const sidebar = within(sidebarEl);

    expect(sidebar.getByText('OO')).toBeTruthy();
    expect(sidebar.getByText(OWNER_PROFILE.displayName)).toBeTruthy();
    expect(sidebar.getByText('owner@example.invalid')).toBeTruthy();
    expect(sidebar.getByText('Owner')).toBeTruthy();
    expect(screen.queryByText(/Akses Global/i)).toBeNull();
    expect(sidebarEl.querySelector('.admin-profile-status-dot')).toBeNull();
    const brandImage = sidebarEl.querySelector('img');
    expect(brandImage).not.toBeNull();
    expect(brandImage?.getAttribute('src')).toContain('oma.png');

    const collapseBtn = sidebar.getByRole('button', {
      name: ADMIN_CATALOG_COPY.SHELL.COLLAPSE_SIDEBAR,
    });
    expect(collapseBtn).toHaveAttribute('aria-expanded', 'true');
    expect(sidebarEl.className).not.toContain('admin-sidebar--collapsed');

    fireEvent.click(collapseBtn);

    const expandBtn = sidebar.getByRole('button', {
      name: ADMIN_CATALOG_COPY.SHELL.EXPAND_SIDEBAR,
    });
    expect(expandBtn).toHaveAttribute('aria-expanded', 'false');
    expect(sidebarEl.className).toContain('admin-sidebar--collapsed');
    expect(
      sidebar.getByRole('link', { name: /Kategori Menu/i }),
    ).toHaveAttribute('title', 'Kategori Menu');

    fireEvent.click(expandBtn);
    expect(sidebarEl.className).not.toContain('admin-sidebar--collapsed');
  });
});
