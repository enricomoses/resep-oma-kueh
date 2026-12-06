import 'server-only';

import { cache } from 'react';

import { getInitialBranches } from '@/features/branches/service.server';

/**
 * Request-scoped RSC memoization so SiteLayout and HomePage share a single
 * Supabase branches read per SSR request while keeping `features/` React-free.
 */
export const getCachedInitialBranches = cache(() => getInitialBranches());
