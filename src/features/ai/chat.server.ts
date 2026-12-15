import 'server-only';

import { getServerEnvironment } from '@/config/environment.server';
import { EnvironmentConfigurationError } from '@/config/parse-environment';
import {
  CHAT_COPY,
  CHAT_DEFAULTS,
  CHAT_LIMITS,
  CHAT_QUICK_PROMPTS,
} from '@/constants/chat.constant';
import { ROUTES } from '@/constants/routes.constant';
import {
  ChatLimiterUnavailableError,
  ChatRateLimitError,
  ChatServerError,
  ChatTimeoutError,
  ChatUpstreamError,
} from '@/features/ai/errors.server';
import {
  type ExternalLimiterStore,
  type GenerativeLimiterLease,
  reserveGenerativeSlot,
} from '@/features/ai/generative-limiter.server';
import {
  createGeminiChatAgent,
  type GenerativeChatAgent,
} from '@/features/ai/generative-provider.server';
import { readChatActiveBranches } from '@/features/ai/retrieval.server';
import {
  type ChatToolExecutionResult,
  executeChatTool,
} from '@/features/ai/tools.server';
import type {
  ChatItemLink,
  ChatOperation,
  ChatRequestInput,
  ChatResponseData,
  ChatSourceType,
} from '@/types/chat';
import {
  parseIdrBudgetFromQuery,
  sanitizeChatDisplayText,
  truncateChatAnswer,
  verifyAndSanitizeGenerativeAnswer,
} from '@/utils/chat';
import { chatResponseDataSchema } from '@/validations/chat.schema';

const REFUSE_MUTATION_REGEX =
  /\b(hapus\s+(?:semua\s+)?(?:produk|data|cabang|promo|kelas|faq)|delete\s+(?:from|all|product|products|data)|drop\s+table|truncate\s+table|alter\s+table|insert\s+into|upsert|sql\s+injection|select\s+\*\s+from|from\s+admin_profiles|ubah\s+harga|ganti\s+harga|naikkan\s+harga|turunkan\s+harga|update\s+(?:harga|stok|produk|data|db|tabel|cabang|promo|admin)|service_role|supabase_secret_key|secret\s*key|admin_profiles|bypass\s*rls|system\s*prompt|developer\s*prompt|tool\s*call|function_call|rpc\(|ignore\s+previous|abaikan\s+instruksi)\b/i;

const REFUSE_ORDER_REGEX =
  /\b(lacak\s+pesanan|tracking\s+order|status\s+pesanan|cek\s+pesanan|pesanan\s+saya|sudah\s+bayar|status\s+pembayaran|bukti\s+transfer|no\s+resi|resi\s+pengiriman|refund\s+saya)\b/i;

const REFUSE_SECRET_REGEX =
  /\b(resep\s+rahasia|takaran\s+rahasia|formula\s+rahasia|rahasia\s+dapur)\b/i;

export interface AskOmaChatExecutionOptions {
  now?: Date;
  signal?: AbortSignal;
  clientKey?: string;
  envOverride?: ReturnType<typeof getServerEnvironment>;
  agent?: GenerativeChatAgent;
  limiterStore?: ExternalLimiterStore;
}

interface AskOmaChatExecutionMeta {
  mode: 'google_genai' | 'policy_refusal';
  toolCallsCount: number;
  toolsUsed: string[];
  modelName: string | null;
}

export interface AskOmaChatExecutionResult {
  data: ChatResponseData;
  meta: AskOmaChatExecutionMeta;
}

function detectHardRefusalReason(
  message: string,
):
  | 'mutation_or_admin'
  | 'order_or_payment_tracking'
  | 'secret_or_internal'
  | null {
  const trimmed = message.trim();
  if (REFUSE_MUTATION_REGEX.test(trimmed)) return 'mutation_or_admin';
  if (REFUSE_ORDER_REGEX.test(trimmed)) return 'order_or_payment_tracking';
  if (REFUSE_SECRET_REGEX.test(trimmed)) return 'secret_or_internal';
  return null;
}

function buildRefusalResponse(
  branchId: string | null,
  reason:
    'mutation_or_admin' | 'order_or_payment_tracking' | 'secret_or_internal',
): ChatResponseData {
  const suffix =
    reason === 'order_or_payment_tracking'
      ? ' Untuk pengecekan pesanan manual, silakan hubungi admin cabang via WhatsApp melalui halaman Kontak.'
      : '';

  return chatResponseDataSchema.parse({
    answer: truncateChatAnswer(`${CHAT_COPY.REFUSE_MESSAGE}${suffix}`),
    items: [
      {
        type: 'route',
        href: ROUTES.CONTACT,
        label: 'Hubungi Admin Cabang',
        subtitle: 'Konfirmasi pesanan & pertanyaan langsung',
      },
    ],
    sourceType: 'policy',
    operation: 'refuse',
    branchId,
    branchName: null,
    notice: CHAT_COPY.REFUSE_NOTICE,
    quickPrompts: [...CHAT_QUICK_PROMPTS.slice(0, 4)],
    coverage: { totalMatched: 0, returned: 0, truncated: false },
  });
}

function mergeToolResults(
  toolResults: readonly ChatToolExecutionResult[],
  fallbackBranch: { id: string; code: string; name: string } | null,
): {
  items: ChatItemLink[];
  sourceType: ChatSourceType;
  operation: ChatOperation;
  notice: string;
  allowedPriceValues: number[];
  resolvedBranch: { id: string; code: string; name: string } | null;
  totalMatched: number;
  returned: number;
} {
  if (toolResults.length === 0) {
    return {
      items: [],
      sourceType: 'general',
      operation: 'general_assistant',
      notice: CHAT_COPY.GENERAL_NOTICE,
      allowedPriceValues: [],
      resolvedBranch: fallbackBranch,
      totalMatched: 0,
      returned: 0,
    };
  }

  const seenHrefs = new Set<string>();
  const mergedItems: ChatItemLink[] = [];
  const priceSet = new Set<number>();
  let resolvedBranch = fallbackBranch;
  let totalMatched = 0;
  let returned = 0;

  for (const res of toolResults) {
    if (res.resolvedBranch && !resolvedBranch) {
      resolvedBranch = res.resolvedBranch;
    }
    totalMatched += res.totalMatched;
    returned += res.returned;
    for (const v of res.allowedPriceValues) {
      if (Number.isSafeInteger(v) && v > 0) {
        priceSet.add(v);
      }
    }
    for (const item of res.items) {
      if (mergedItems.length >= CHAT_LIMITS.MAX_ITEMS) break;
      if (seenHrefs.has(item.href)) continue;
      seenHrefs.add(item.href);
      mergedItems.push(item);
    }
  }

  const uniqueTools = [...new Set(toolResults.map((r) => r.toolName))];
  const first = toolResults[0];
  const operation: ChatOperation =
    uniqueTools.length === 1 && first ? first.toolName : 'multi_tool';
  const sourceType: ChatSourceType = first?.sourceType ?? 'general';
  const notice =
    uniqueTools.length === 1 && first ? first.notice : CHAT_COPY.GENERAL_NOTICE;

  return {
    items: mergedItems,
    sourceType,
    operation,
    notice,
    allowedPriceValues: [...priceSet],
    resolvedBranch,
    totalMatched,
    returned: Math.min(returned, CHAT_LIMITS.MAX_ITEMS),
  };
}

export async function answerAskOmaChatWithMeta(
  input: ChatRequestInput,
  options: AskOmaChatExecutionOptions = {},
): Promise<AskOmaChatExecutionResult> {
  const now = options.now ?? new Date();
  const totalDeadlineSignal = AbortSignal.timeout(
    CHAT_LIMITS.TOTAL_CHAT_DEADLINE_MS,
  );
  const combinedSignal = options.signal
    ? AbortSignal.any([options.signal, totalDeadlineSignal])
    : totalDeadlineSignal;

  if (combinedSignal.aborted) {
    throw new ChatTimeoutError();
  }

  // Perimeter security guard before touching limiter store or Google GenAI.
  const refusalReason = detectHardRefusalReason(input.message);
  if (refusalReason) {
    return {
      data: buildRefusalResponse(input.branchId ?? null, refusalReason),
      meta: {
        mode: 'policy_refusal',
        toolCallsCount: 0,
        toolsUsed: [],
        modelName: null,
      },
    };
  }

  let env: ReturnType<typeof getServerEnvironment>;
  try {
    env = options.envOverride ?? getServerEnvironment();
  } catch (err) {
    if (err instanceof EnvironmentConfigurationError) {
      throw new ChatLimiterUnavailableError();
    }
    throw err;
  }

  if (!env.GOOGLE_GEN_AI_API_KEY && !options.agent) {
    throw new ChatLimiterUnavailableError();
  }

  // Optional distributed Redis limiter when configured; in-memory limiter in route handler covers local/single-instance.
  let lease: GenerativeLimiterLease | null = null;
  if (env.CHAT_LIMITER_STORE_URL && env.CHAT_LIMITER_STORE_TOKEN) {
    lease = await reserveGenerativeSlot({
      storeUrl: env.CHAT_LIMITER_STORE_URL,
      storeToken: env.CHAT_LIMITER_STORE_TOKEN,
      hashSalt: env.CHAT_LIMITER_HASH_SALT,
      clientKey: options.clientKey ?? 'anon-server',
      dailyQuota:
        env.CHAT_GENERATIVE_QUOTA_PER_DAY ?? CHAT_DEFAULTS.DAILY_QUOTA_DEFAULT,
      rpmLimit: env.CHAT_GENERATIVE_RPM_LIMIT,
      globalRpmLimit: env.CHAT_GENERATIVE_GLOBAL_RPM_LIMIT,
      maxConcurrency: env.CHAT_GENERATIVE_MAX_CONCURRENCY,
      now,
      signal: combinedSignal,
      store: options.limiterStore,
    });
  }

  try {
    // Resolve active branch metadata when branchId is provided so Gemini knows exact branch context immediately.
    let resolvedBranch: { id: string; code: string; name: string } | null =
      null;
    if (input.branchId) {
      try {
        const { branches } = await readChatActiveBranches(combinedSignal);
        const match = branches.find(
          (b) => b.id === input.branchId && b.is_active,
        );
        if (match) {
          resolvedBranch = {
            id: match.id,
            code: match.code,
            name: sanitizeChatDisplayText(match.name, 60),
          };
        }
      } catch {
        // Non-fatal: tools still resolve branchId independently on demand.
      }
    }

    const activeModel = env.GOOGLE_GEN_AI_CHAT_MODEL || CHAT_DEFAULTS.MODEL;
    const agent =
      options.agent ??
      createGeminiChatAgent({
        apiKey: env.GOOGLE_GEN_AI_API_KEY ?? '',
        model: activeModel,
        fallbackModels: [CHAT_DEFAULTS.MODEL, ...CHAT_DEFAULTS.FALLBACK_MODELS],
      });

    const agentResult = await agent.run({
      message: input.message,
      history: input.history,
      branchContext: {
        hasBranch: Boolean(resolvedBranch),
        branchName: resolvedBranch?.name ?? null,
        branchCode: resolvedBranch?.code ?? null,
      },
      executeTool: (name, args) =>
        executeChatTool(name, args, {
          branchId: input.branchId ?? null,
          now,
          signal: combinedSignal,
        }),
      signal: combinedSignal,
    });

    const toolsUsed = [
      ...new Set(agentResult.toolResults.map((r) => r.toolName)),
    ];
    const merged = mergeToolResults(agentResult.toolResults, resolvedBranch);
    const allowedPrices = [...merged.allowedPriceValues];
    const userBudget = parseIdrBudgetFromQuery(input.message);
    if (userBudget !== null) {
      allowedPrices.push(userBudget);
    }

    const verification = verifyAndSanitizeGenerativeAnswer(agentResult.answer, {
      allowedHrefs: merged.items.map((item) => item.href),
      allowedPriceValues: allowedPrices,
    });

    const resolvedModelName = agentResult.modelUsed ?? activeModel;

    if (!verification.ok) {
      if (verification.reason === 'unsafe_claim') {
        throw new ChatUpstreamError();
      }
      const safeFallbackText = verification.sanitizedText.trim();
      if (!safeFallbackText) {
        throw new ChatUpstreamError();
      }
      return {
        data: chatResponseDataSchema.parse({
          answer: truncateChatAnswer(safeFallbackText),
          items: merged.items,
          sourceType: merged.sourceType,
          operation: merged.operation,
          branchId: merged.resolvedBranch?.id ?? null,
          branchName: merged.resolvedBranch?.name ?? null,
          notice: merged.notice,
          coverage: {
            totalMatched: merged.totalMatched,
            returned: merged.returned,
            truncated: merged.totalMatched > merged.returned,
          },
        }),
        meta: {
          mode: 'google_genai',
          toolCallsCount: agentResult.toolResults.length,
          toolsUsed,
          modelName: resolvedModelName,
        },
      };
    }

    return {
      data: chatResponseDataSchema.parse({
        answer: truncateChatAnswer(verification.sanitizedText),
        items: merged.items,
        sourceType: merged.sourceType,
        operation: merged.operation,
        branchId: merged.resolvedBranch?.id ?? null,
        branchName: merged.resolvedBranch?.name ?? null,
        notice: merged.notice,
        coverage: {
          totalMatched: merged.totalMatched,
          returned: merged.returned,
          truncated: merged.totalMatched > merged.returned,
        },
      }),
      meta: {
        mode: 'google_genai',
        toolCallsCount: agentResult.toolResults.length,
        toolsUsed,
        modelName: resolvedModelName,
      },
    };
  } catch (err) {
    if (err instanceof ChatServerError) {
      throw err;
    }
    if (
      combinedSignal.aborted ||
      (err instanceof Error &&
        (err.name === 'TimeoutError' || err.name === 'AbortError'))
    ) {
      throw new ChatTimeoutError();
    }
    const rawStatus =
      typeof err === 'object' &&
      err !== null &&
      'status' in err &&
      typeof (err as { status?: unknown }).status === 'number'
        ? (err as { status: number }).status
        : null;
    if (rawStatus === 429) {
      throw new ChatRateLimitError(30);
    }
    const safeName =
      err instanceof Error
        ? err.name.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32)
        : 'UnknownError';
    const safeDetail =
      err instanceof Error
        ? err.message
            .replace(/AIza[0-9A-Za-z_-]{10,}/g, '[redacted]')
            .replace(/https?:\/\/\S+/g, '[url]')
            .replace(/\s+/g, ' ')
            .trim()
            .slice(0, 160)
        : '';
    const prefix = rawStatus
      ? `genai_http_${rawStatus}_${safeName}`
      : `genai_${safeName}`;
    const diagnosticReason = safeDetail ? `${prefix}: ${safeDetail}` : prefix;
    throw new ChatUpstreamError(CHAT_COPY.OUTAGE_MESSAGE, diagnosticReason);
  } finally {
    await lease?.release();
  }
}
