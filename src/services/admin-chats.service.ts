import { API_ENDPOINTS } from '@/constants/endpoint.constant';
import { requestApi } from '@/lib/axios';
import type {
  AdminChatListQuery,
  AdminChatReviewPatchInput,
} from '@/types/admin-chats';
import {
  adminChatDeleteResponseSchema,
  adminChatDetailResponseSchema,
  adminChatListResponseSchema,
  adminChatMutationResponseSchema,
} from '@/validations/admin-chats.schema';

export const adminChatsService = {
  list: (params: AdminChatListQuery = {}, signal?: AbortSignal) =>
    requestApi(
      {
        method: 'GET',
        url: API_ENDPOINTS.ADMIN_CHATS,
        params,
        signal,
      },
      adminChatListResponseSchema,
    ),
  detail: (id: string, signal?: AbortSignal) =>
    requestApi(
      {
        method: 'GET',
        url: API_ENDPOINTS.ADMIN_CHAT_DETAIL(id),
        signal,
      },
      adminChatDetailResponseSchema,
    ),
  updateReview: (
    id: string,
    payload: AdminChatReviewPatchInput,
    signal?: AbortSignal,
  ) =>
    requestApi(
      {
        method: 'PATCH',
        url: API_ENDPOINTS.ADMIN_CHAT_DETAIL(id),
        data: payload,
        signal,
      },
      adminChatMutationResponseSchema,
    ),
  remove: (id: string, signal?: AbortSignal) =>
    requestApi(
      {
        method: 'DELETE',
        url: API_ENDPOINTS.ADMIN_CHAT_DETAIL(id),
        signal,
      },
      adminChatDeleteResponseSchema,
    ),
};
