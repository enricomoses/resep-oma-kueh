import 'server-only';

import type { NextResponse } from 'next/server';
import { z } from 'zod';

import { ADMIN_CATALOG_LIMITS } from '@/constants/admin-catalog.constant';
import { AuthError } from '@/features/auth/errors.server';
import { createServerAuthClient } from '@/lib/supabase/server';
import type {
  AdminChatItem,
  AdminChatListItem,
  AdminChatListQuery,
  AdminChatListResponse,
} from '@/types/admin-chats';
import type { AdminSessionProfile } from '@/types/auth';
import {
  adminChatItemSchema,
  adminChatListItemSchema,
  adminChatListQuerySchema,
  adminChatListResponseSchema,
  adminChatReviewPatchSchema,
} from '@/validations/admin-chats.schema';

interface AdminChatsOptions {
  response?: NextResponse;
  signal?: AbortSignal;
}

interface RawChatRow {
  id: string;
  request_id: string;
  session_id: string | null;
  branch_id: string | null;
  user_message: string;
  assistant_response: string;
  operation: string;
  source_type: string;
  model_name: string | null;
  tool_calls_count: number;
  tools_used: string[];
  response_status: string;
  duration_ms: number;
  review_status: string;
  review_note: string | null;
  reviewed_at: string | null;
  created_at: string;
  updated_at: string;
  branches?: { id: string; code: string; name: string } | null;
}

const uuidSchema = z.uuid();

const CHAT_SELECT_COLUMNS =
  'id,request_id,session_id,branch_id,user_message,assistant_response,operation,source_type,model_name,tool_calls_count,tools_used,response_status,duration_ms,review_status,review_note,reviewed_at,created_at,updated_at,branches(id,code,name)';

const CHAT_PREVIEW_MAX_CHARS = 180;

function toChatPreview(
  value: string,
  maxChars = CHAT_PREVIEW_MAX_CHARS,
): string {
  const normalized = value.replace(/\s+/g, ' ').trim();
  if (normalized.length <= maxChars) {
    return normalized;
  }
  return `${normalized.slice(0, maxChars - 1).trimEnd()}…`;
}

function withReadDeadline(signal?: AbortSignal): AbortSignal {
  const deadline = AbortSignal.timeout(ADMIN_CATALOG_LIMITS.READ_TIMEOUT_MS);
  return signal ? AbortSignal.any([signal, deadline]) : deadline;
}

function assertOwner(profile: AdminSessionProfile): void {
  if (profile.role !== 'owner') {
    throw new AuthError(
      'Hanya Owner yang dapat mengelola log chat AI.',
      'FORBIDDEN',
      403,
    );
  }
}

function mapChatRow(row: RawChatRow): AdminChatItem {
  return adminChatItemSchema.parse({
    id: row.id,
    requestId: row.request_id,
    sessionId: row.session_id,
    branchId: row.branch_id,
    branchName: row.branches?.name ?? null,
    userMessage: row.user_message,
    assistantResponse: row.assistant_response,
    operation: row.operation,
    sourceType: row.source_type,
    modelName: row.model_name,
    toolCallsCount: row.tool_calls_count,
    toolsUsed: Array.isArray(row.tools_used) ? row.tools_used : [],
    responseStatus:
      row.response_status === 'refused' || row.response_status === 'error'
        ? row.response_status
        : 'ok',
    durationMs: row.duration_ms,
    reviewStatus:
      row.review_status === 'good' ||
      row.review_status === 'needs_improvement' ||
      row.review_status === 'flagged'
        ? row.review_status
        : 'unreviewed',
    reviewNote: row.review_note,
    reviewedAt: row.reviewed_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  });
}

function mapChatListItem(item: AdminChatItem): AdminChatListItem {
  return adminChatListItemSchema.parse({
    id: item.id,
    branchId: item.branchId,
    branchName: item.branchName,
    userMessagePreview: toChatPreview(item.userMessage),
    assistantResponsePreview: toChatPreview(item.assistantResponse),
    responseStatus: item.responseStatus,
    reviewStatus: item.reviewStatus,
    createdAt: item.createdAt,
  });
}

export async function listAdminChats(
  profile: AdminSessionProfile,
  rawQuery: AdminChatListQuery = {},
  options: AdminChatsOptions = {},
): Promise<AdminChatListResponse> {
  assertOwner(profile);

  const parsedQuery = adminChatListQuerySchema.safeParse(rawQuery);
  if (!parsedQuery.success) {
    throw new AuthError(
      'Parameter filter log chat tidak valid.',
      'VALIDATION_ERROR',
      422,
    );
  }

  const query = parsedQuery.data;
  const supabase = await createServerAuthClient(options.response);
  const signal = withReadDeadline(options.signal);

  const [chatsRes, branchesRes] = await Promise.all([
    supabase
      .from('chats')
      .select(CHAT_SELECT_COLUMNS)
      .order('created_at', { ascending: false })
      .order('id', { ascending: false })
      .limit(500)
      .abortSignal(signal),
    supabase
      .from('branches')
      .select('id,code,name')
      .order('sort_order')
      .order('id')
      .limit(24)
      .abortSignal(signal),
  ]);

  if (chatsRes.error || branchesRes.error) {
    throw new AuthError(
      'Gagal memuat data log chat AI dari database.',
      'INTERNAL_ERROR',
      500,
    );
  }

  const allRows = ((chatsRes.data ?? []) as RawChatRow[]).map(mapChatRow);

  const summary = {
    total: allRows.length,
    unreviewed: allRows.filter((r) => r.reviewStatus === 'unreviewed').length,
    needsAttention: allRows.filter(
      (r) =>
        r.reviewStatus === 'needs_improvement' ||
        r.reviewStatus === 'flagged' ||
        r.responseStatus === 'error',
    ).length,
    good: allRows.filter((r) => r.reviewStatus === 'good').length,
  };

  const normalizedSearch = query.search.toLowerCase();
  const filtered = allRows.filter((row) => {
    if (
      query.reviewStatus !== 'all' &&
      row.reviewStatus !== query.reviewStatus
    ) {
      return false;
    }
    if (
      query.responseStatus !== 'all' &&
      row.responseStatus !== query.responseStatus
    ) {
      return false;
    }
    if (query.branchId !== 'all') {
      if (query.branchId === 'none') {
        if (row.branchId !== null) return false;
      } else if (row.branchId !== query.branchId) {
        return false;
      }
    }
    if (normalizedSearch) {
      const haystack = [
        row.userMessage,
        row.assistantResponse,
        row.reviewNote ?? '',
        row.operation,
        ...row.toolsUsed,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(normalizedSearch)) {
        return false;
      }
    }
    return true;
  });

  const total = filtered.length;
  const totalPages = total === 0 ? 1 : Math.ceil(total / query.limit);
  const safePage = Math.min(query.page, totalPages);
  const startIndex = (safePage - 1) * query.limit;
  const pageItems = filtered
    .slice(startIndex, startIndex + query.limit)
    .map(mapChatListItem);

  return adminChatListResponseSchema.parse({
    items: pageItems,
    branches: (branchesRes.data ?? []).map((b) => ({
      id: b.id,
      code: b.code,
      name: b.name,
    })),
    summary,
    pagination: {
      page: safePage,
      limit: query.limit,
      total,
      totalPages,
    },
  });
}

export async function getAdminChatById(
  profile: AdminSessionProfile,
  id: string,
  options: AdminChatsOptions = {},
): Promise<AdminChatItem> {
  assertOwner(profile);

  if (!uuidSchema.safeParse(id).success) {
    throw new AuthError('ID log chat tidak valid.', 'VALIDATION_ERROR', 422);
  }

  const supabase = await createServerAuthClient(options.response);
  const { data, error } = await supabase
    .from('chats')
    .select(CHAT_SELECT_COLUMNS)
    .eq('id', id)
    .abortSignal(withReadDeadline(options.signal))
    .maybeSingle();

  if (error) {
    throw new AuthError(
      'Gagal memuat detail log chat AI dari database.',
      'INTERNAL_ERROR',
      500,
    );
  }

  if (!data) {
    throw new AuthError('Log chat tidak ditemukan.', 'NOT_FOUND', 404);
  }

  return mapChatRow(data as RawChatRow);
}

export async function updateAdminChatReview(
  profile: AdminSessionProfile,
  id: string,
  rawBody: unknown,
  options: AdminChatsOptions = {},
): Promise<AdminChatItem> {
  assertOwner(profile);

  if (!uuidSchema.safeParse(id).success) {
    throw new AuthError('ID log chat tidak valid.', 'VALIDATION_ERROR', 422);
  }

  const parsed = adminChatReviewPatchSchema.safeParse(rawBody);
  if (!parsed.success) {
    const fieldErrors: Record<string, string[]> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path.join('.') || 'root';
      if (!fieldErrors[key]) fieldErrors[key] = [];
      fieldErrors[key].push(issue.message);
    }
    throw new AuthError(
      'Data evaluasi chat tidak valid.',
      'VALIDATION_ERROR',
      422,
      { fieldErrors },
    );
  }

  const supabase = await createServerAuthClient(options.response);
  const { data, error } = await supabase
    .from('chats')
    .update({
      review_status: parsed.data.reviewStatus,
      review_note: parsed.data.reviewNote,
      reviewed_by: profile.userId,
      reviewed_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select(CHAT_SELECT_COLUMNS)
    .abortSignal(withReadDeadline(options.signal))
    .maybeSingle();

  if (error) {
    throw new AuthError(
      'Gagal menyimpan evaluasi log chat.',
      'INTERNAL_ERROR',
      500,
    );
  }

  if (!data) {
    throw new AuthError('Log chat tidak ditemukan.', 'NOT_FOUND', 404);
  }

  return mapChatRow(data as RawChatRow);
}

export async function deleteAdminChat(
  profile: AdminSessionProfile,
  id: string,
  options: AdminChatsOptions = {},
): Promise<{ deletedId: string }> {
  assertOwner(profile);

  if (!uuidSchema.safeParse(id).success) {
    throw new AuthError('ID log chat tidak valid.', 'VALIDATION_ERROR', 422);
  }

  const supabase = await createServerAuthClient(options.response);
  const { data, error } = await supabase
    .from('chats')
    .delete()
    .eq('id', id)
    .select('id')
    .abortSignal(withReadDeadline(options.signal))
    .maybeSingle();

  if (error) {
    throw new AuthError('Gagal menghapus log chat.', 'INTERNAL_ERROR', 500);
  }

  if (!data) {
    throw new AuthError('Log chat tidak ditemukan.', 'NOT_FOUND', 404);
  }

  return { deletedId: data.id };
}
