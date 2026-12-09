import { beforeEach, describe, expect, it, vi } from 'vitest';

const mockRpc = vi.fn();

vi.mock('@/lib/supabase/public-read.server', () => ({
  createChatReadClient: () => ({
    rpc: (...args: unknown[]) => {
      mockRpc(...args);
      return {
        abortSignal: () => {
          const next = mockRpc.mock.results.at(-1)?.value as
            { error: unknown } | Promise<{ error: unknown }> | undefined;
          return Promise.resolve(next ?? { error: null });
        },
      };
    },
  }),
}));

describe('Ask Oma chat interaction logger (fail-safe RPC)', () => {
  beforeEach(() => {
    mockRpc.mockReset();
  });

  it('invokes record_chat_log RPC with sanitized bounded fields and returns true on success', async () => {
    mockRpc.mockReturnValueOnce({ error: null });
    const { recordChatInteractionLog } =
      await import('@/features/ai/chat-log.server');

    const ok = await recordChatInteractionLog({
      requestId: 'f0400000-0000-4000-8000-000000000101',
      sessionId: 'f0400000-0000-4000-8000-000000000102',
      branchId: 'f0400000-0000-4000-8000-000000000001',
      userMessage: 'Halo <script>alert(1)</script> menu apa saja?',
      assistantResponse: 'Berikut menu Resep Oma Kueh.',
      operation: 'search_menu',
      sourceType: 'catalog',
      modelName: 'gemini-3.8-flash',
      toolCallsCount: 1,
      toolsUsed: ['search_menu'],
      responseStatus: 'ok',
      durationMs: 420,
    });

    expect(ok).toBe(true);
    expect(mockRpc).toHaveBeenCalledTimes(1);
    const [fnName, payload] = mockRpc.mock.calls[0] as [
      string,
      Record<string, unknown>,
    ];
    expect(fnName).toBe('record_chat_log');
    expect(payload.p_user_message).not.toContain('<script>');
    expect(payload.p_tools_used).toEqual(['search_menu']);
    expect(payload.p_response_status).toBe('ok');
  });

  it('fails safely without throwing when RPC returns an error or rejects', async () => {
    mockRpc.mockReturnValueOnce({ error: new Error('DB_UNAVAILABLE') });
    const { recordChatInteractionLog } =
      await import('@/features/ai/chat-log.server');

    const ok = await recordChatInteractionLog({
      requestId: 'f0400000-0000-4000-8000-000000000103',
      sessionId: null,
      branchId: null,
      userMessage: 'Ada promo?',
      assistantResponse: 'Saat ini belum ada promo aktif.',
      operation: 'get_active_promotions',
      sourceType: 'promotions',
      modelName: 'gemini-3.8-flash',
      toolCallsCount: 1,
      toolsUsed: ['get_active_promotions'],
      responseStatus: 'ok',
      durationMs: 310,
    });

    expect(ok).toBe(false);
  });
});
