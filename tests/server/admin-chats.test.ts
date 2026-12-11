import { beforeEach, describe, expect, it, vi } from 'vitest';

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

const STAFF_PROFILE: AdminSessionProfile = {
  userId: 'f0400000-0000-4000-8000-000000000902',
  email: 'staff@example.com',
  displayName: 'Admin Surabaya',
  role: 'branch_admin',
  branchId: 'f0400000-0000-4000-8000-000000000001',
  branchCode: 'surabaya',
  branchName: 'Surabaya',
};

const CHAT_1_ID = 'f0400000-0000-4000-8000-000000000701';
const CHAT_2_ID = 'f0400000-0000-4000-8000-000000000702';
const SURABAYA_ID = 'f0400000-0000-4000-8000-000000000001';

const state = vi.hoisted(() => ({
  activeProfile: null as AdminSessionProfile | null,
  chats: [
    {
      id: 'f0400000-0000-4000-8000-000000000701',
      request_id: 'f0400000-0000-4000-8000-000000000801',
      session_id: 'f0400000-0000-4000-8000-000000000851',
      branch_id: 'f0400000-0000-4000-8000-000000000001',
      user_message: 'Ada chiffon di bawah 25 ribu?',
      assistant_response: 'Ada Coffee Chiffon Rp 18.000 di cabang Surabaya.',
      operation: 'search_menu',
      source_type: 'catalog',
      model_name: 'gemini-3.8-flash',
      tool_calls_count: 1,
      tools_used: ['search_menu'],
      response_status: 'ok',
      duration_ms: 520,
      review_status: 'unreviewed',
      review_note: null as string | null,
      reviewed_at: null as string | null,
      created_at: '2026-12-09T09:00:00Z',
      updated_at: '2026-12-09T09:00:00Z',
      branches: {
        id: 'f0400000-0000-4000-8000-000000000001',
        code: 'surabaya',
        name: 'Surabaya',
      },
    },
    {
      id: 'f0400000-0000-4000-8000-000000000702',
      request_id: 'f0400000-0000-4000-8000-000000000802',
      session_id: null,
      branch_id: null,
      user_message: 'Bisa kirim ke luar pulau?',
      assistant_response: 'Silakan konfirmasi pengiriman ke admin cabang.',
      operation: 'search_faqs',
      source_type: 'faqs',
      model_name: 'gemini-3.8-flash',
      tool_calls_count: 1,
      tools_used: ['search_faqs'],
      response_status: 'ok',
      duration_ms: 610,
      review_status: 'needs_improvement',
      review_note: 'Perlu tambah FAQ pengiriman luar kota.' as string | null,
      reviewed_at: '2026-12-09T09:10:00Z' as string | null,
      created_at: '2026-12-09T08:55:00Z',
      updated_at: '2026-12-09T09:10:00Z',
      branches: null,
    },
  ],
  branches: [
    {
      id: 'f0400000-0000-4000-8000-000000000001',
      code: 'surabaya',
      name: 'Surabaya',
    },
  ],
}));

vi.mock('@/features/auth/admin-guard.server', () => ({
  requireApiAdmin: vi.fn(async (opts?: { roles?: readonly string[] }) => {
    if (!state.activeProfile) {
      const { AuthError } = await import('@/features/auth/errors.server');
      throw new AuthError('Unauthorized', 'UNAUTHENTICATED', 401);
    }
    if (opts?.roles && !opts.roles.includes(state.activeProfile.role)) {
      const { AuthError } = await import('@/features/auth/errors.server');
      throw new AuthError('Forbidden', 'FORBIDDEN', 403);
    }
    return state.activeProfile;
  }),
}));

vi.mock('@/features/auth/csrf.server', () => ({
  assertSameOriginRequest: vi.fn(),
}));

vi.mock('@/lib/supabase/server', () => ({
  createServerAuthClient: vi.fn(async () => ({
    from: (table: string) => {
      let mode: 'select' | 'update' | 'delete' = 'select';
      let updatePayload: Record<string, unknown> | null = null;
      let eqId: string | null = null;

      const chain = {
        select: () => chain,
        update: (payload: Record<string, unknown>) => {
          mode = 'update';
          updatePayload = payload;
          return chain;
        },
        delete: () => {
          mode = 'delete';
          return chain;
        },
        eq: (col: string, val: string) => {
          if (col === 'id') eqId = val;
          return chain;
        },
        order: () => chain,
        limit: () => chain,
        abortSignal: () => chain,
        maybeSingle: () => {
          if (table === 'chats' && mode === 'select' && eqId) {
            const found = state.chats.find((c) => c.id === eqId) ?? null;
            return Promise.resolve({ data: found, error: null });
          }
          if (table === 'chats' && mode === 'update' && eqId && updatePayload) {
            const idx = state.chats.findIndex((c) => c.id === eqId);
            if (idx === -1) return Promise.resolve({ data: null, error: null });
            const updated = {
              ...state.chats[idx],
              review_status: String(updatePayload.review_status),
              review_note: (updatePayload.review_note as string | null) ?? null,
              reviewed_at: String(updatePayload.reviewed_at),
              updated_at: String(updatePayload.reviewed_at),
            };
            state.chats[idx] = updated;
            return Promise.resolve({ data: updated, error: null });
          }
          if (table === 'chats' && mode === 'delete' && eqId) {
            const idx = state.chats.findIndex((c) => c.id === eqId);
            if (idx === -1) return Promise.resolve({ data: null, error: null });
            const [removed] = state.chats.splice(idx, 1);
            return Promise.resolve({ data: { id: removed.id }, error: null });
          }
          return Promise.resolve({ data: null, error: null });
        },
        then: (
          resolve: (value: { data: unknown; error: unknown }) => unknown,
        ) => {
          if (table === 'branches') {
            return Promise.resolve(
              resolve({ data: state.branches, error: null }),
            );
          }
          return Promise.resolve(
            resolve({ data: [...state.chats], error: null }),
          );
        },
      };
      return chain;
    },
  })),
}));

describe('Admin Chats QA monitoring API routes', () => {
  beforeEach(() => {
    state.activeProfile = OWNER_PROFILE;
  });

  it('lists chats with summary counts, filtering, and blocks branch_admin with 403', async () => {
    const { GET } = await import('@/app/api/admin/chats/route');

    const res = await GET(
      new Request(
        `http://localhost:3000/api/admin/chats?reviewStatus=unreviewed&branchId=${SURABAYA_ID}`,
      ),
    );
    expect(res.status).toBe(200);
    const json = (await res.json()) as {
      ok: boolean;
      data: {
        items: Array<{
          id: string;
          userMessagePreview: string;
          assistantResponsePreview: string;
        }>;
        summary: { total: number; unreviewed: number; needsAttention: number };
      };
    };
    expect(json.ok).toBe(true);
    expect(json.data.items).toHaveLength(1);
    expect(json.data.items[0]?.id).toBe(CHAT_1_ID);
    expect(json.data.items[0]?.userMessagePreview).toBe(
      'Ada chiffon di bawah 25 ribu?',
    );
    expect(json.data.items[0]?.assistantResponsePreview).toBe(
      'Ada Coffee Chiffon Rp 18.000 di cabang Surabaya.',
    );
    expect(json.data.summary.total).toBe(2);
    expect(json.data.summary.needsAttention).toBe(1);

    // Branch admin is forbidden
    state.activeProfile = STAFF_PROFILE;
    const forbiddenRes = await GET(
      new Request('http://localhost:3000/api/admin/chats'),
    );
    expect(forbiddenRes.status).toBe(403);
  });

  it('fetches full chat detail by id, validates uuid, returns 404 for unknown id, and blocks branch_admin', async () => {
    const { GET } = await import('@/app/api/admin/chats/[id]/route');

    const detailRes = await GET(
      new Request(`http://localhost:3000/api/admin/chats/${CHAT_1_ID}`),
      { params: Promise.resolve({ id: CHAT_1_ID }) },
    );
    expect(detailRes.status).toBe(200);
    const detailJson = (await detailRes.json()) as {
      ok: boolean;
      data: {
        chat: {
          id: string;
          userMessage: string;
          assistantResponse: string;
          toolsUsed: string[];
        };
      };
    };
    expect(detailJson.ok).toBe(true);
    expect(detailJson.data.chat.id).toBe(CHAT_1_ID);
    expect(detailJson.data.chat.userMessage).toBe(
      'Ada chiffon di bawah 25 ribu?',
    );
    expect(detailJson.data.chat.toolsUsed).toEqual(['search_menu']);

    const invalidIdRes = await GET(
      new Request('http://localhost:3000/api/admin/chats/not-a-uuid'),
      { params: Promise.resolve({ id: 'not-a-uuid' }) },
    );
    expect(invalidIdRes.status).toBe(422);

    const notFoundRes = await GET(
      new Request(
        'http://localhost:3000/api/admin/chats/f0400000-0000-4000-8000-000000000999',
      ),
      {
        params: Promise.resolve({
          id: 'f0400000-0000-4000-8000-000000000999',
        }),
      },
    );
    expect(notFoundRes.status).toBe(404);

    state.activeProfile = STAFF_PROFILE;
    const forbiddenRes = await GET(
      new Request(`http://localhost:3000/api/admin/chats/${CHAT_1_ID}`),
      { params: Promise.resolve({ id: CHAT_1_ID }) },
    );
    expect(forbiddenRes.status).toBe(403);
  });

  it('updates review status/note, rejects XSS note, and deletes chat log', async () => {
    const { PATCH, DELETE } = await import('@/app/api/admin/chats/[id]/route');

    // XSS rejected with 422
    const xssRes = await PATCH(
      new Request(`http://localhost:3000/api/admin/chats/${CHAT_1_ID}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reviewStatus: 'flagged',
          reviewNote: '<script>alert(1)</script>',
        }),
      }),
      { params: Promise.resolve({ id: CHAT_1_ID }) },
    );
    expect(xssRes.status).toBe(422);

    // Valid review update
    const patchRes = await PATCH(
      new Request(`http://localhost:3000/api/admin/chats/${CHAT_1_ID}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reviewStatus: 'good',
          reviewNote: 'Harga dan rekomendasi sudah akurat.',
        }),
      }),
      { params: Promise.resolve({ id: CHAT_1_ID }) },
    );
    expect(patchRes.status).toBe(200);
    const patchJson = (await patchRes.json()) as {
      ok: boolean;
      data: { chat: { reviewStatus: string; reviewNote: string } };
    };
    expect(patchJson.data.chat.reviewStatus).toBe('good');
    expect(patchJson.data.chat.reviewNote).toBe(
      'Harga dan rekomendasi sudah akurat.',
    );

    // Delete log
    const delRes = await DELETE(
      new Request(`http://localhost:3000/api/admin/chats/${CHAT_2_ID}`, {
        method: 'DELETE',
      }),
      { params: Promise.resolve({ id: CHAT_2_ID }) },
    );
    expect(delRes.status).toBe(200);
    const delJson = (await delRes.json()) as {
      ok: boolean;
      data: { deletedId: string };
    };
    expect(delJson.data.deletedId).toBe(CHAT_2_ID);
  });
});
