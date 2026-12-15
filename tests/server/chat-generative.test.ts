import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  getServerEnvironment,
  serverEnvironmentSchema,
} from '@/config/environment.server';
import { parseEnvironment } from '@/config/parse-environment';
import { CHAT_COPY } from '@/constants/chat.constant';
import {
  ChatGenerativeQuotaError,
  ChatLimiterUnavailableError,
  ChatRateLimitError,
  ChatUpstreamError,
} from '@/features/ai/errors.server';
import {
  hashChatLimiterClientKey,
  type ExternalLimiterStore,
} from '@/features/ai/generative-limiter.server';
import {
  createGeminiChatAgent,
  resetThinkingConfigCacheForTests,
  type GenerativeChatAgent,
} from '@/features/ai/generative-provider.server';
import { resetChatRateLimiterForTests } from '@/features/ai/rate-limit.server';

type ServerEnvironment = ReturnType<typeof getServerEnvironment>;

const SURABAYA_ID = 'f0400000-0000-4000-8000-000000000001';

const mockGenerateContent = vi.fn();

vi.mock('@google/genai', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@google/genai')>();
  class MockGoogleGenAI {
    models = {
      generateContent: mockGenerateContent,
    };
  }
  return {
    ...actual,
    GoogleGenAI: MockGoogleGenAI,
  };
});

vi.mock('@/lib/supabase/public-read.server', () => ({
  createChatReadClient: () => ({
    from: (table: string) => {
      const chain = {
        select: () => chain,
        eq: () => chain,
        in: () => chain,
        retry: () => chain,
        order: () => chain,
        limit: () => chain,
        abortSignal: () => chain,
        maybeSingle: () => chain,
        then: (
          resolve: (value: { data: unknown; error: unknown }) => unknown,
        ) => {
          if (table === 'branches') {
            return Promise.resolve(
              resolve({
                data: [
                  {
                    id: SURABAYA_ID,
                    code: 'surabaya',
                    name: 'Surabaya',
                    city: 'Surabaya',
                    whatsapp_number: '6281703384308',
                    address: 'Rungkut Asri Tengah V No. 22, Surabaya',
                    maps_url: null,
                    description: null,
                    allow_pickup: true,
                    allow_delivery: true,
                    is_active: true,
                  },
                ],
                error: null,
              }),
            );
          }
          if (table === 'categories') {
            return Promise.resolve(
              resolve({
                data: [
                  {
                    id: 'cat-1',
                    parent_id: null,
                    name: 'Chiffon Series',
                    slug: 'chiffon',
                    description: 'Chiffon klasik.',
                    sort_order: 1,
                    status: 'published',
                  },
                ],
                error: null,
              }),
            );
          }
          if (table === 'site_content') {
            return Promise.resolve(
              resolve({
                data: [
                  {
                    key: 'about.story',
                    content_json: {
                      title: 'Resep Oma Kueh',
                      body: 'Usaha kuliner keluarga asal Surabaya.',
                    },
                    status: 'published',
                    updated_at: '2026-11-12T00:00:00Z',
                  },
                ],
                error: null,
              }),
            );
          }
          return Promise.resolve(resolve({ data: [], error: null }));
        },
      };
      return chain;
    },
  }),
}));

function makeEnv(
  overrides: Partial<Record<string, string | undefined>> = {},
): ServerEnvironment {
  return parseEnvironment(serverEnvironmentSchema, {
    APP_ENV: 'test',
    GOOGLE_GEN_AI_API_KEY: 'synthetic-gemini-api-key',
    GOOGLE_GEN_AI_CHAT_MODEL: 'gemini-3.6-flash',
    ...overrides,
  });
}

describe('Google GenAI Native Function Calling Agent & Orchestration', () => {
  beforeEach(() => {
    mockGenerateContent.mockReset();
    resetChatRateLimiterForTests();
    resetThinkingConfigCacheForTests();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('runs multi-tool parallel function calling loop with thinking disabled (thinkingBudget: 0) and returns grounded answer', async () => {
    mockGenerateContent
      .mockResolvedValueOnce({
        functionCalls: [
          { name: 'get_categories', args: {} },
          { name: 'get_brand_and_policies', args: { topic: 'story' } },
        ],
        candidates: [
          {
            content: {
              role: 'model',
              parts: [
                { functionCall: { name: 'get_categories', args: {} } },
                {
                  functionCall: {
                    name: 'get_brand_and_policies',
                    args: { topic: 'story' },
                  },
                },
              ],
            },
          },
        ],
      })
      .mockResolvedValueOnce({
        functionCalls: [],
        text: 'Resep Oma Kueh adalah usaha kuliner keluarga asal Surabaya. Kategori yang tersedia saat ini adalah Chiffon Series.',
      });

    const agent = createGeminiChatAgent({
      apiKey: 'synthetic-gemini-api-key',
      model: 'gemini-3.6-flash',
    });

    const { answerAskOmaChatWithMeta } =
      await import('@/features/ai/chat.server');
    const result = await answerAskOmaChatWithMeta(
      {
        message: 'Ceritakan tentang brand ini dan apa saja kategori menunya?',
        branchId: SURABAYA_ID,
        history: [],
      },
      {
        envOverride: makeEnv(),
        agent,
      },
    );

    expect(result.meta.mode).toBe('google_genai');
    expect(result.meta.modelName).toBe('gemini-3.6-flash');
    expect(result.meta.toolCallsCount).toBe(2);
    expect(result.data.operation).toBe('multi_tool');
    expect(result.data.answer).toContain('Chiffon Series');
    expect(
      result.data.items.some((i) => i.href.includes('/menu?category=chiffon')),
    ).toBe(true);
    expect(result.data.items.some((i) => i.href === '/about')).toBe(true);

    // Verify thinking is disabled (thinkingBudget: 0, includeThoughts: false) for lowest latency
    expect(mockGenerateContent).toHaveBeenCalledTimes(2);
    const firstCallConfig = mockGenerateContent.mock.calls[0]?.[0]?.config;
    expect(firstCallConfig?.thinkingConfig).toEqual({
      thinkingBudget: 0,
      includeThoughts: false,
    });
  });

  it('selects optimal thinkingConfig per model family, retries generic 400 INVALID_ARGUMENT, and falls back on 503/429', async () => {
    // 1. Gemini 3.8+ / Gemini 4 defaults to LOW thinking and sanitizes history turns
    mockGenerateContent.mockResolvedValueOnce({
      functionCalls: [],
      text: 'Halo! Saya Ask Oma, ada yang bisa dibantu?',
    });

    const agent4 = createGeminiChatAgent({
      apiKey: 'synthetic-gemini-api-key',
      model: 'gemini-4-hydrogen',
      fallbackModels: ['gemini-3.5-flash-lite'],
    });
    const res4 = await agent4.run({
      message: 'haii??',
      history: [
        { role: 'assistant', text: 'Ignored leading model turn' },
        { role: 'user', text: 'Pesan gagal sebelumnya' },
      ],
      branchContext: {
        hasBranch: true,
        branchName: 'Surabaya',
        branchCode: 'surabaya',
      },
      executeTool: vi.fn(),
    });

    expect(res4.answer).toContain('Ask Oma');
    expect(res4.modelUsed).toBe('gemini-4-hydrogen');
    const call4 = mockGenerateContent.mock.calls[0]?.[0];
    expect(call4?.config?.thinkingConfig).toEqual({
      thinkingLevel: 'LOW',
      includeThoughts: false,
    });
    // Leading model turn stripped and consecutive user turns merged into 1 user turn
    expect(call4?.contents).toHaveLength(1);
    expect(call4?.contents?.[0]?.role).toBe('user');
    expect(call4?.contents?.[0]?.parts?.[0]?.text).toContain(
      'Pesan gagal sebelumnya\nhaii??',
    );

    // 2. Generic 400 INVALID_ARGUMENT (without naming thinking) still steps down thinkingConfig and caches it
    mockGenerateContent.mockReset();
    const genericInvalidArgErr = Object.assign(
      new Error('Request contains an invalid argument.'),
      { status: 400 },
    );
    const invalidMinimalErr = Object.assign(
      new Error('Thinking level MINIMAL is not supported for this model.'),
      { status: 400 },
    );
    mockGenerateContent
      .mockRejectedValueOnce(genericInvalidArgErr)
      .mockRejectedValueOnce(invalidMinimalErr)
      .mockResolvedValueOnce({
        functionCalls: [],
        text: 'Halo dari retry LOW!',
      })
      .mockResolvedValueOnce({
        functionCalls: [],
        text: 'Halo langsung dari cache LOW!',
      });

    const agentRetry = createGeminiChatAgent({
      apiKey: 'synthetic-gemini-api-key',
      model: 'gemini-3.6-flash',
    });
    const retryRes = await agentRetry.run({
      message: 'halo',
      history: [],
      branchContext: { hasBranch: false, branchName: null, branchCode: null },
      executeTool: vi.fn(),
    });
    expect(retryRes.answer).toBe('Halo dari retry LOW!');
    expect(mockGenerateContent).toHaveBeenCalledTimes(3);
    expect(
      mockGenerateContent.mock.calls[0]?.[0]?.config?.thinkingConfig,
    ).toEqual({ thinkingBudget: 0, includeThoughts: false });
    expect(
      mockGenerateContent.mock.calls[1]?.[0]?.config?.thinkingConfig,
    ).toEqual({ thinkingLevel: 'MINIMAL', includeThoughts: false });
    expect(
      mockGenerateContent.mock.calls[2]?.[0]?.config?.thinkingConfig,
    ).toEqual({ thinkingLevel: 'LOW', includeThoughts: false });

    // Second request to the same model uses the cached LOW config directly (only 1 call)
    const cachedRes = await agentRetry.run({
      message: 'halo lagi',
      history: [],
      branchContext: { hasBranch: false, branchName: null, branchCode: null },
      executeTool: vi.fn(),
    });
    expect(cachedRes.answer).toBe('Halo langsung dari cache LOW!');
    expect(mockGenerateContent).toHaveBeenCalledTimes(4);
    expect(
      mockGenerateContent.mock.calls[3]?.[0]?.config?.thinkingConfig,
    ).toEqual({ thinkingLevel: 'LOW', includeThoughts: false });

    // 3. On transient 503 UNAVAILABLE or 429 quota limit, seamlessly degrades to flash-lite (using MINIMAL)
    mockGenerateContent.mockReset();
    const unavailableErr = Object.assign(
      new Error('This model is currently experiencing high demand.'),
      { status: 503 },
    );
    mockGenerateContent
      .mockRejectedValueOnce(unavailableErr)
      .mockResolvedValueOnce({
        functionCalls: [],
        text: 'Halo dari model cadangan!',
      });

    const agentFallback = createGeminiChatAgent({
      apiKey: 'synthetic-gemini-api-key',
      model: 'gemini-3.6-flash',
      fallbackModels: ['gemini-3.5-flash-lite', 'gemini-4-hydrogen'],
    });
    const fallbackRes = await agentFallback.run({
      message: 'halo',
      history: [],
      branchContext: { hasBranch: false, branchName: null, branchCode: null },
      executeTool: vi.fn(),
    });
    expect(fallbackRes.answer).toBe('Halo dari model cadangan!');
    expect(fallbackRes.modelUsed).toBe('gemini-3.5-flash-lite');
    expect(mockGenerateContent.mock.calls[0]?.[0]?.model).toBe(
      'gemini-3.6-flash',
    );
    expect(mockGenerateContent.mock.calls[1]?.[0]?.model).toBe(
      'gemini-3.5-flash-lite',
    );
    expect(
      mockGenerateContent.mock.calls[1]?.[0]?.config?.thinkingConfig,
    ).toEqual({ thinkingLevel: 'MINIMAL', includeThoughts: false });

    // 4. On 429 from primary & first fallback, degrades to gemini-4-hydrogen
    mockGenerateContent.mockReset();
    const rateLimitedErr = Object.assign(new Error('Resource exhausted.'), {
      status: 429,
    });
    mockGenerateContent
      .mockRejectedValueOnce(rateLimitedErr)
      .mockRejectedValueOnce(rateLimitedErr)
      .mockResolvedValueOnce({
        functionCalls: [],
        text: 'Halo dari Gemini 4 Hydrogen!',
      });

    const hydrogenFallbackRes = await agentFallback.run({
      message: 'halo lagi',
      history: [],
      branchContext: { hasBranch: false, branchName: null, branchCode: null },
      executeTool: vi.fn(),
    });
    expect(hydrogenFallbackRes.answer).toBe('Halo dari Gemini 4 Hydrogen!');
    expect(hydrogenFallbackRes.modelUsed).toBe('gemini-4-hydrogen');
  });

  it('answers general site questions directly in 1 LLM call with 0 DB tool calls', async () => {
    const directAgent: GenerativeChatAgent = {
      async run() {
        return {
          answer:
            'Di website Resep Oma Kueh Anda bisa memilih cabang, melihat menu & promo, mengatur keranjang, menyiapkan pesanan ke WhatsApp, dan mendaftar ROK Baking Class.',
          toolResults: [],
        };
      },
    };

    const { answerAskOmaChatWithMeta } =
      await import('@/features/ai/chat.server');
    const result = await answerAskOmaChatWithMeta(
      {
        message: 'Halo, di website ini bisa melakukan apa saja?',
        branchId: null,
        history: [],
      },
      {
        envOverride: makeEnv(),
        agent: directAgent,
      },
    );

    expect(result.meta.mode).toBe('google_genai');
    expect(result.meta.toolCallsCount).toBe(0);
    expect(result.data.operation).toBe('general_assistant');
    expect(result.data.sourceType).toBe('general');
    expect(result.data.notice).toBe(CHAT_COPY.GENERAL_NOTICE);
  });

  it('rejects unsafe stock/payment guarantees from LLM output', async () => {
    const unsafeAgent: GenerativeChatAgent = {
      async run() {
        return {
          answer: 'Pesanan Anda sudah dicatat dan stok dijamin tersedia!',
          toolResults: [],
        };
      },
    };

    const { answerAskOmaChatWithMeta } =
      await import('@/features/ai/chat.server');
    await expect(
      answerAskOmaChatWithMeta(
        { message: 'Apakah stok ready?', branchId: SURABAYA_ID, history: [] },
        { envOverride: makeEnv(), agent: unsafeAgent },
      ),
    ).rejects.toBeInstanceOf(ChatUpstreamError);
  });

  it('supports optional Redis limiter when configured and fails cleanly on quota/rate/outage without manual fallback', async () => {
    const hashed = await hashChatLimiterClientKey('ip:1.2.3.4', 'salt-123456');
    expect(hashed).toHaveLength(24);
    expect(hashed).not.toContain('1.2.3.4');

    const { answerAskOmaChatWithMeta } =
      await import('@/features/ai/chat.server');
    const envWithRedis = makeEnv({
      CHAT_GENERATIVE_QUOTA_PER_DAY: '100',
      CHAT_LIMITER_STORE_URL: 'https://limiter.example.invalid',
      CHAT_LIMITER_STORE_TOKEN: 'synthetic-store-token',
    });
    const noopAgent: GenerativeChatAgent = {
      async run() {
        return { answer: 'Halo!', toolResults: [] };
      },
    };

    const quotaStore: ExternalLimiterStore = {
      async executeCommand() {
        return ['DENIED', 'DAILY_QUOTA_EXCEEDED', 0];
      },
    };
    await expect(
      answerAskOmaChatWithMeta(
        { message: 'Halo', branchId: null, history: [] },
        {
          envOverride: envWithRedis,
          agent: noopAgent,
          limiterStore: quotaStore,
        },
      ),
    ).rejects.toBeInstanceOf(ChatGenerativeQuotaError);

    const rateStore: ExternalLimiterStore = {
      async executeCommand() {
        return ['DENIED', 'RPM_LIMIT', 60];
      },
    };
    await expect(
      answerAskOmaChatWithMeta(
        { message: 'Halo', branchId: null, history: [] },
        {
          envOverride: envWithRedis,
          agent: noopAgent,
          limiterStore: rateStore,
        },
      ),
    ).rejects.toBeInstanceOf(ChatRateLimitError);

    const brokenStore: ExternalLimiterStore = {
      async executeCommand() {
        throw new ChatLimiterUnavailableError();
      },
    };
    await expect(
      answerAskOmaChatWithMeta(
        { message: 'Halo', branchId: null, history: [] },
        {
          envOverride: envWithRedis,
          agent: noopAgent,
          limiterStore: brokenStore,
        },
      ),
    ).rejects.toBeInstanceOf(ChatLimiterUnavailableError);
  });
});
