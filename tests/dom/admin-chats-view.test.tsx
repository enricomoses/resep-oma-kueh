import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { AdminChatsView } from '@/app/admin/(dashboard)/chats/_components/admin-chats-view';
import { ReactQueryProvider } from '@/providers';
import type { AdminChatListResponse } from '@/types/admin-chats';
import type { AdminSessionProfile } from '@/types/auth';

const OWNER_PROFILE: AdminSessionProfile = {
  userId: 'f0400000-0000-4000-8000-000000000901',
  email: 'owner@example.com',
  displayName: 'Owner Oma',
  role: 'owner',
  branchId: null,
  branchCode: null,
  branchName: null,
};

const INITIAL_DATA: AdminChatListResponse = {
  items: [
    {
      id: 'f0400000-0000-4000-8000-000000000701',
      requestId: 'f0400000-0000-4000-8000-000000000801',
      sessionId: null,
      branchId: 'f0400000-0000-4000-8000-000000000001',
      branchName: 'Surabaya',
      userMessage: 'Ada chiffon di bawah 25 ribu?',
      assistantResponse: 'Ada Coffee Chiffon seharga Rp 18.000 di Surabaya.',
      operation: 'search_menu',
      sourceType: 'catalog',
      modelName: 'gemini-3.8-flash',
      toolCallsCount: 1,
      toolsUsed: ['search_menu'],
      responseStatus: 'ok',
      durationMs: 480,
      reviewStatus: 'unreviewed',
      reviewNote: null,
      reviewedAt: null,
      createdAt: '2026-12-09T09:00:00Z',
      updatedAt: '2026-12-09T09:00:00Z',
    },
  ],
  branches: [
    {
      id: 'f0400000-0000-4000-8000-000000000001',
      code: 'surabaya',
      name: 'Surabaya',
    },
  ],
  summary: {
    total: 1,
    unreviewed: 1,
    needsAttention: 0,
    good: 0,
  },
  pagination: {
    page: 1,
    limit: 15,
    total: 1,
    totalPages: 1,
  },
};

const mockUpdateReview = vi.fn();
const mockRemove = vi.fn();

vi.mock('@/services/admin-chats.service', () => ({
  adminChatsService: {
    list: vi.fn(async () => ({
      ok: true,
      data: INITIAL_DATA,
      requestId: 'req-list',
    })),
    updateReview: (...args: unknown[]) => mockUpdateReview(...args),
    remove: (...args: unknown[]) => mockRemove(...args),
  },
}));

describe('AdminChatsView DOM behavior', () => {
  beforeEach(() => {
    mockUpdateReview.mockReset();
    mockRemove.mockReset();
  });

  afterEach(() => {
    cleanup();
  });

  it('renders chat Q&A cards, saves review evaluation, and confirms deletion', async () => {
    mockUpdateReview.mockResolvedValueOnce({
      ok: true,
      requestId: 'req-patch',
      data: {
        chat: {
          ...INITIAL_DATA.items[0],
          reviewStatus: 'good',
          reviewNote: 'Sudah akurat',
        },
      },
    });
    mockRemove.mockResolvedValueOnce({
      ok: true,
      requestId: 'req-del',
      data: { deletedId: INITIAL_DATA.items[0].id },
    });

    render(
      <ReactQueryProvider>
        <AdminChatsView profile={OWNER_PROFILE} initialData={INITIAL_DATA} />
      </ReactQueryProvider>,
    );

    expect(screen.getByText('Log & Evaluasi Chat AI')).toBeInTheDocument();
    expect(
      screen.getByText('Ada chiffon di bawah 25 ribu?'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Ada Coffee Chiffon seharga Rp 18.000 di Surabaya.'),
    ).toBeInTheDocument();

    const statusSelect = screen.getByLabelText(
      `Status evaluasi untuk log ${INITIAL_DATA.items[0].id}`,
    );
    fireEvent.click(statusSelect);
    fireEvent.click(screen.getByRole('option', { name: 'Jawaban Baik' }));

    const noteInput = screen.getByLabelText(
      `Catatan evaluasi untuk log ${INITIAL_DATA.items[0].id}`,
    );
    fireEvent.change(noteInput, { target: { value: 'Sudah akurat' } });

    fireEvent.click(screen.getByRole('button', { name: 'Simpan Evaluasi' }));

    await waitFor(() => {
      expect(mockUpdateReview).toHaveBeenCalledWith(INITIAL_DATA.items[0].id, {
        reviewStatus: 'good',
        reviewNote: 'Sudah akurat',
      });
    });

    fireEvent.click(screen.getByRole('button', { name: 'Hapus log chat' }));
    expect(screen.getByText('Hapus log chat ini?')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Hapus Permanen' }));

    await waitFor(() => {
      expect(mockRemove).toHaveBeenCalledWith(INITIAL_DATA.items[0].id);
    });
  });
});
