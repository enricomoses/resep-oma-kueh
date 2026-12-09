import type { z } from 'zod';

import type {
  CHAT_OPERATIONS,
  CHAT_SOURCE_TYPES,
  CHAT_TOOL_NAMES,
} from '@/constants/chat.constant';
import type {
  chatItemLinkSchema,
  chatRequestSchema,
  chatResponseDataSchema,
} from '@/validations/chat.schema';

export type ChatToolName = (typeof CHAT_TOOL_NAMES)[number];
export type ChatOperation = (typeof CHAT_OPERATIONS)[number];
export type ChatSourceType = (typeof CHAT_SOURCE_TYPES)[number];
export type ChatRequestInput = z.input<typeof chatRequestSchema>;
export type ChatItemLink = z.infer<typeof chatItemLinkSchema>;
export type ChatResponseData = z.infer<typeof chatResponseDataSchema>;
