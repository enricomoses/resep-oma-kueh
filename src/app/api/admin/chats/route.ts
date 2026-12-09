import { listAdminChats } from '@/features/admin-catalog/chats.server';
import { requireApiAdmin } from '@/features/auth/admin-guard.server';
import {
  createAuthJsonError,
  createAuthJsonSuccess,
  createCookieCarrierResponse,
} from '@/features/auth/http.server';
import { adminChatListResponseSchema } from '@/validations/admin-chats.schema';

export async function GET(request: Request) {
  const requestId = crypto.randomUUID();
  const carrier = createCookieCarrierResponse();

  try {
    const profile = await requireApiAdmin({
      roles: ['owner'],
      response: carrier,
    });

    const url = new URL(request.url);
    const result = await listAdminChats(
      profile,
      {
        page: url.searchParams.get('page') ?? undefined,
        limit: url.searchParams.get('limit') ?? undefined,
        search: url.searchParams.get('search') ?? undefined,
        reviewStatus: (url.searchParams.get('reviewStatus') ?? undefined) as
          | 'all'
          | 'unreviewed'
          | 'good'
          | 'needs_improvement'
          | 'flagged'
          | undefined,
        responseStatus: (url.searchParams.get('responseStatus') ??
          undefined) as 'all' | 'ok' | 'refused' | 'error' | undefined,
        branchId: url.searchParams.get('branchId') ?? undefined,
      },
      {
        response: carrier,
        signal: request.signal,
      },
    );

    return createAuthJsonSuccess(
      result,
      adminChatListResponseSchema,
      requestId,
      carrier,
    );
  } catch (err) {
    return createAuthJsonError(err, requestId, carrier);
  }
}
