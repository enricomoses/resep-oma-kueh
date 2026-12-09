'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  QUERY_KEYS,
  QUERY_LIMITS,
  STALE_TIME,
  toAdminQueryIdentity,
} from '@/constants/query-keys.constant';
import { adminChatsService } from '@/services/admin-chats.service';
import type {
  AdminChatListQuery,
  AdminChatListResponse,
  AdminChatReviewPatchInput,
} from '@/types/admin-chats';
import type { AdminSessionProfile } from '@/types/auth';

export function useAdminChatsQuery(
  profile: AdminSessionProfile,
  params: AdminChatListQuery,
  initialData?: AdminChatListResponse,
) {
  const identity = toAdminQueryIdentity(profile);
  const queryParams = {
    page: Number(params.page ?? 1),
    limit: Number(params.limit ?? 15),
    search: params.search ?? '',
    reviewStatus: params.reviewStatus ?? 'all',
    responseStatus: params.responseStatus ?? 'all',
    branchId: params.branchId ?? 'all',
  };

  return useQuery({
    queryKey: QUERY_KEYS.ADMIN_CHATS(identity, queryParams),
    queryFn: async ({ signal }) => {
      const response = await adminChatsService.list(queryParams, signal);
      return response.data;
    },
    initialData,
    staleTime: STALE_TIME.ADMIN_FRESH,
    gcTime: QUERY_LIMITS.ADMIN_GC_TIME_MS,
  });
}

export function useUpdateAdminChatReviewMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: {
      id: string;
      payload: AdminChatReviewPatchInput;
    }) => {
      const response = await adminChatsService.updateReview(
        input.id,
        input.payload,
      );
      return response.data.chat;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.ADMIN_CHATS_ALL,
      });
    },
  });
}

export function useDeleteAdminChatMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await adminChatsService.remove(id);
      return response.data.deletedId;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.ADMIN_CHATS_ALL,
      });
    },
  });
}
