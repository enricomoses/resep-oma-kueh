import { z } from 'zod';

import {
  CHAT_LIMITS,
  CHAT_OPERATIONS,
  CHAT_SOURCE_TYPES,
} from '@/constants/chat.constant';
import { isSafeChatHref } from '@/utils/chat';

const chatRoleSchema = z.enum(['user', 'assistant']);
const chatOperationSchema = z.enum(CHAT_OPERATIONS);
const chatSourceTypeSchema = z.enum(CHAT_SOURCE_TYPES);

const chatHistoryEntrySchema = z.strictObject({
  role: chatRoleSchema,
  text: z.string().trim().min(1).max(CHAT_LIMITS.MAX_MESSAGE_LENGTH),
});

export const chatRequestSchema = z.strictObject({
  message: z.string().trim().min(1).max(CHAT_LIMITS.MAX_MESSAGE_LENGTH),
  branchId: z.uuid().nullable().optional().default(null),
  sessionId: z.uuid().nullable().optional().default(null),
  history: z
    .array(chatHistoryEntrySchema)
    .max(CHAT_LIMITS.MAX_HISTORY_ENTRIES)
    .optional()
    .default([]),
});

export const chatItemLinkSchema = z.strictObject({
  type: z.enum(['product', 'class', 'whatsapp', 'route']),
  slug: z.string().min(1).max(160).optional(),
  href: z
    .string()
    .min(1)
    .max(512)
    .refine(isSafeChatHref, 'Unsafe chat link target'),
  label: z.string().min(1).max(200),
  subtitle: z.string().max(240).optional(),
  priceLabel: z.string().max(120).optional(),
  badge: z.string().max(80).optional(),
});

export const chatResponseDataSchema = z.strictObject({
  answer: z.string().min(1).max(CHAT_LIMITS.MAX_ANSWER_LENGTH),
  items: z.array(chatItemLinkSchema).max(CHAT_LIMITS.MAX_ITEMS),
  sourceType: chatSourceTypeSchema,
  operation: chatOperationSchema,
  branchId: z.uuid().nullable(),
  branchName: z.string().max(100).nullable(),
  notice: z.string().min(1).max(400),
  quickPrompts: z.array(z.string().min(1).max(160)).max(6).optional(),
  coverage: z.strictObject({
    totalMatched: z.int().nonnegative(),
    returned: z.int().nonnegative().max(CHAT_LIMITS.MAX_ITEMS),
    truncated: z.boolean(),
  }),
});

export const searchMenuToolArgsSchema = z.object({
  query: z.string().trim().max(CHAT_LIMITS.MAX_SEARCH_CHARS).optional(),
  categorySlug: z.string().trim().max(80).optional(),
  dietSlug: z
    .enum(['gluten-free', 'vegan', 'egg-free', 'dairy-free'])
    .optional(),
  maxPriceIdr: z.coerce.number().int().positive().max(1_000_000_000).optional(),
  featuredOnly: z.boolean().optional(),
  bestSellerOnly: z.boolean().optional(),
  newOnly: z.boolean().optional(),
  limit: z.coerce.number().int().min(1).max(CHAT_LIMITS.MAX_ITEMS).optional(),
});

export const productDetailToolArgsSchema = z.object({
  query: z.string().trim().min(1).max(CHAT_LIMITS.MAX_SEARCH_CHARS),
});

export const promotionsToolArgsSchema = z.object({
  limit: z.coerce.number().int().min(1).max(CHAT_LIMITS.MAX_ITEMS).optional(),
});

export const bakingClassesToolArgsSchema = z.object({
  limit: z.coerce.number().int().min(1).max(CHAT_LIMITS.MAX_ITEMS).optional(),
});

export const brandAndPoliciesToolArgsSchema = z.object({
  topic: z
    .enum([
      'all',
      'story',
      'values',
      'custom_business',
      'policies',
      'testimonials',
    ])
    .optional()
    .default('all'),
});

export const searchFaqsToolArgsSchema = z.object({
  query: z.string().trim().max(CHAT_LIMITS.MAX_SEARCH_CHARS).optional(),
  limit: z.coerce.number().int().min(1).max(CHAT_LIMITS.MAX_ITEMS).optional(),
});
