import type {
  AdminChatResponseStatus,
  AdminChatReviewStatus,
} from '@/types/admin-chats';

export function getReviewBadge(status: AdminChatReviewStatus): {
  label: string;
  tone: 'neutral' | 'success' | 'accent' | 'danger';
} {
  switch (status) {
    case 'good':
      return { label: 'Jawaban Baik', tone: 'success' };
    case 'needs_improvement':
      return { label: 'Perlu Perbaikan', tone: 'accent' };
    case 'flagged':
      return { label: 'Ditandai', tone: 'danger' };
    default:
      return { label: 'Belum Direview', tone: 'neutral' };
  }
}

export function getResponseBadge(status: AdminChatResponseStatus): {
  label: string;
  tone: 'success' | 'accent' | 'danger';
} {
  switch (status) {
    case 'refused':
      return { label: 'Ditolak Kebijakan', tone: 'accent' };
    case 'error':
      return { label: 'Error', tone: 'danger' };
    default:
      return { label: 'OK', tone: 'success' };
  }
}
