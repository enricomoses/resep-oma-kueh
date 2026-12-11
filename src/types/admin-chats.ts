import type { z } from 'zod';

import type {
  adminChatItemSchema,
  adminChatListItemSchema,
  adminChatListQuerySchema,
  adminChatListResponseSchema,
  adminChatResponseStatusSchema,
  adminChatReviewPatchSchema,
  adminChatReviewStatusSchema,
} from '@/validations/admin-chats.schema';

export type AdminChatReviewStatus = z.infer<typeof adminChatReviewStatusSchema>;
export type AdminChatResponseStatus = z.infer<
  typeof adminChatResponseStatusSchema
>;
export type AdminChatListQuery = z.input<typeof adminChatListQuerySchema>;
export type AdminChatReviewPatchInput = z.input<
  typeof adminChatReviewPatchSchema
>;
export type AdminChatListItem = z.infer<typeof adminChatListItemSchema>;
export type AdminChatItem = z.infer<typeof adminChatItemSchema>;
export type AdminChatListResponse = z.infer<typeof adminChatListResponseSchema>;
