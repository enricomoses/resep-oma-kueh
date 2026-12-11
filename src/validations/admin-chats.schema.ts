import { z } from 'zod';

const ADMIN_CHAT_REVIEW_STATUSES = [
  'unreviewed',
  'good',
  'needs_improvement',
  'flagged',
] as const;

const ADMIN_CHAT_RESPONSE_STATUSES = ['ok', 'refused', 'error'] as const;

const UNSAFE_HTML_OR_SCHEME =
  /(?:javascript:|vbscript:|data:text\/html|<[/!A-Za-z])/i;

export const adminChatReviewStatusSchema = z.enum(ADMIN_CHAT_REVIEW_STATUSES);
export const adminChatResponseStatusSchema = z.enum(
  ADMIN_CHAT_RESPONSE_STATUSES,
);

export const adminChatListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).max(1000).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(15),
  search: z.string().trim().max(100).optional().default(''),
  reviewStatus: z
    .enum(['all', ...ADMIN_CHAT_REVIEW_STATUSES])
    .optional()
    .default('all'),
  responseStatus: z
    .enum(['all', ...ADMIN_CHAT_RESPONSE_STATUSES])
    .optional()
    .default('all'),
  branchId: z.string().trim().optional().default('all'),
});

export const adminChatReviewPatchSchema = z.strictObject({
  reviewStatus: adminChatReviewStatusSchema,
  reviewNote: z
    .string()
    .trim()
    .max(1000)
    .refine(
      (value) => !UNSAFE_HTML_OR_SCHEME.test(value),
      'Catatan tidak boleh berisi tag HTML atau tautan tidak aman.',
    )
    .nullable()
    .optional()
    .transform((v) => (v === '' ? null : (v ?? null))),
});

export const adminChatListItemSchema = z.strictObject({
  id: z.uuid(),
  branchId: z.uuid().nullable(),
  branchName: z.string().nullable(),
  userMessagePreview: z.string(),
  assistantResponsePreview: z.string(),
  responseStatus: adminChatResponseStatusSchema,
  reviewStatus: adminChatReviewStatusSchema,
  createdAt: z.string(),
});

export const adminChatItemSchema = z.strictObject({
  id: z.uuid(),
  requestId: z.uuid(),
  sessionId: z.uuid().nullable(),
  branchId: z.uuid().nullable(),
  branchName: z.string().nullable(),
  userMessage: z.string(),
  assistantResponse: z.string(),
  operation: z.string(),
  sourceType: z.string(),
  modelName: z.string().nullable(),
  toolCallsCount: z.int().nonnegative(),
  toolsUsed: z.array(z.string()),
  responseStatus: adminChatResponseStatusSchema,
  durationMs: z.int().nonnegative(),
  reviewStatus: adminChatReviewStatusSchema,
  reviewNote: z.string().nullable(),
  reviewedAt: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

const adminChatSummarySchema = z.strictObject({
  total: z.int().nonnegative(),
  unreviewed: z.int().nonnegative(),
  needsAttention: z.int().nonnegative(),
  good: z.int().nonnegative(),
});

const adminChatBranchOptionSchema = z.strictObject({
  id: z.uuid(),
  code: z.string(),
  name: z.string(),
});

export const adminChatListResponseSchema = z.strictObject({
  items: z.array(adminChatListItemSchema),
  branches: z.array(adminChatBranchOptionSchema),
  summary: adminChatSummarySchema,
  pagination: z.strictObject({
    page: z.int().positive(),
    limit: z.int().positive(),
    total: z.int().nonnegative(),
    totalPages: z.int().nonnegative(),
  }),
});

export const adminChatDetailResponseSchema = z.strictObject({
  chat: adminChatItemSchema,
});

export const adminChatMutationResponseSchema = z.strictObject({
  chat: adminChatItemSchema,
});

export const adminChatDeleteResponseSchema = z.strictObject({
  deletedId: z.uuid(),
});
