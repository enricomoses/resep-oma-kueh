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
    GOOGLE_GEN_AI_CHAT_MODEL: 'gemini-3.8-flash',
    ...overrides,
  });
}

describe('Google GenAI Native Function Calling Agent & Orchestration', () => {
  beforeEach(() => {
    mockGenerateContent.mockReset();
    resetChatRateLimiterForTests();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('runs multi-tool parallel function calling loop with ThinkingLevel.MINIMAL and returns grounded answer', async () => {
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
      model: 'gemini-3.8-flash',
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
    expect(result.meta.toolCallsCount).toBe(2);
    expect(result.data.operation).toBe('multi_tool');
    expect(result.data.answer).toContain('Chiffon Series');
    expect(
      result.data.items.some((i) => i.href.includes('/menu?category=chiffon')),
    ).toBe(true);
    expect(result.data.items.some((i) => i.href === '/about')).toBe(true);

    // Verify ThinkingLevel.MINIMAL was passed for token efficiency
    expect(mockGenerateContent).toHaveBeenCalledTimes(2);
    const firstCallConfig = mockGenerateContent.mock.calls[0]?.[0]?.config;
    expect(firstCallConfig?.thinkingConfig?.thinkingLevel).toBe('MINIMAL');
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
