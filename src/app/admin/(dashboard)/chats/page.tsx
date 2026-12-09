import type { Metadata } from 'next';
import { connection } from 'next/server';
import { Suspense } from 'react';

import { ROUTES } from '@/constants/routes.constant';
import { listAdminChats } from '@/features/admin-catalog/chats.server';
import { requireAdminSession } from '@/features/auth/admin-guard.server';

import { AdminFaqsSkeleton } from '../../_components/skeletons/admin-faqs-skeleton';
import { AdminForbiddenPanel } from '../_components/admin-forbidden-panel';

import { AdminChatsView } from './_components/admin-chats-view';

export const instant = false;

export const metadata: Metadata = {
  title: 'Log & Evaluasi Chat AI · Admin Resep Oma Kueh',
  robots: { index: false, follow: false },
};

async function AdminChatsContent() {
  await connection();
  const profile = await requireAdminSession(ROUTES.ADMIN_CHATS);
  if (profile.role !== 'owner') {
    return <AdminForbiddenPanel />;
  }

  const initialData = await listAdminChats(profile);
  return <AdminChatsView profile={profile} initialData={initialData} />;
}

export default function AdminChatsPage() {
  return (
    <Suspense fallback={<AdminFaqsSkeleton />}>
      <AdminChatsContent />
    </Suspense>
  );
}
