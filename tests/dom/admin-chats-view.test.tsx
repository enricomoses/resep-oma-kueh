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
import type { AdminChatItem, AdminChatListResponse } from '@/types/admin-chats';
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

const FULL_CHAT_ITEM: AdminChatItem = {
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
};

const INITIAL_DATA: AdminChatListResponse = {
  items: [
    {
      id: FULL_CHAT_ITEM.id,
      branchId: FULL_CHAT_ITEM.branchId,
      branchName: FULL_CHAT_ITEM.branchName,
      userMessagePreview: FULL_CHAT_ITEM.userMessage,
      assistantResponsePreview: FULL_CHAT_ITEM.assistantResponse,
      responseStatus: FULL_CHAT_ITEM.responseStatus,
      reviewStatus: FULL_CHAT_ITEM.reviewStatus,
      createdAt: FULL_CHAT_ITEM.createdAt,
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

const mockDetail = vi.fn();
const mockUpdateReview = vi.fn();
const mockRemove = vi.fn();

vi.mock('@/services/admin-chats.service', () => ({
  adminChatsService: {
    list: vi.fn(async () => ({
      ok: true,
      data: INITIAL_DATA,
      requestId: 'req-list',
    })),
    detail: (...args: unknown[]) => mockDetail(...args),
    updateReview: (...args: unknown[]) => mockUpdateReview(...args),
    remove: (...args: unknown[]) => mockRemove(...args),
  },
}));

describe('AdminChatsView DOM behavior', () => {
  beforeEach(() => {
    mockDetail.mockReset();
    mockUpdateReview.mockReset();
    mockRemove.mockReset();
  });

  afterEach(() => {
    cleanup();
  });

  it('renders Q&A table, opens detail modal on click, saves review evaluation, and confirms deletion', async () => {
    mockDetail.mockResolvedValue({
      ok: true,
      requestId: 'req-detail',
      data: { chat: FULL_CHAT_ITEM },
    });
    mockUpdateReview.mockResolvedValueOnce({
      ok: true,
      requestId: 'req-patch',
      data: {
        chat: {
          ...FULL_CHAT_ITEM,
          reviewStatus: 'good',
          reviewNote: 'Sudah akurat',
          updatedAt: '2026-12-09T09:05:00Z',
        },
      },
    });
    mockRemove.mockResolvedValueOnce({
      ok: true,
      requestId: 'req-del',
      data: { deletedId: FULL_CHAT_ITEM.id },
    });

    render(
      <ReactQueryProvider>
        <AdminChatsView profile={OWNER_PROFILE} initialData={INITIAL_DATA} />
      </ReactQueryProvider>,
    );

    expect(screen.getByText('Log & Evaluasi Chat AI')).toBeInTheDocument();
    expect(screen.getByRole('table')).toBeInTheDocument();
    expect(
      screen.getByText('Ada chiffon di bawah 25 ribu?'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Ada Coffee Chiffon seharga Rp 18.000 di Surabaya.'),
    ).toBeInTheDocument();

    // Evaluation form is not inline in the table before opening detail
    expect(
      screen.queryByRole('button', { name: 'Simpan' }),
    ).not.toBeInTheDocument();

    // Open detail modal
    fireEvent.click(
      screen.getByRole('button', {
        name: `Lihat detail percakapan: ${FULL_CHAT_ITEM.userMessage}`,
      }),
    );

    await waitFor(() => {
      expect(mockDetail).toHaveBeenCalledWith(
        FULL_CHAT_ITEM.id,
        expect.any(AbortSignal),
      );
    });

    const statusSelect = await screen.findByLabelText(
      `Status evaluasi untuk log ${FULL_CHAT_ITEM.id}`,
    );
    fireEvent.click(statusSelect);
    fireEvent.click(screen.getByRole('option', { name: 'Jawaban Baik' }));

    const noteInput = screen.getByLabelText(
      `Catatan evaluasi untuk log ${FULL_CHAT_ITEM.id}`,
    );
    fireEvent.change(noteInput, { target: { value: 'Sudah akurat' } });

    fireEvent.click(screen.getByRole('button', { name: 'Simpan' }));
    fireEvent.click(screen.getByRole('button', { name: 'Ya, Simpan' }));

    await waitFor(() => {
      expect(mockUpdateReview).toHaveBeenCalledWith(FULL_CHAT_ITEM.id, {
        reviewStatus: 'good',
        reviewNote: 'Sudah akurat',
      });
    });

    fireEvent.click(screen.getByRole('button', { name: 'Hapus log chat' }));
    expect(screen.getByText('Hapus log chat ini?')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Hapus Permanen' }));

    await waitFor(() => {
      expect(mockRemove).toHaveBeenCalledWith(FULL_CHAT_ITEM.id);
    });
  });
});
