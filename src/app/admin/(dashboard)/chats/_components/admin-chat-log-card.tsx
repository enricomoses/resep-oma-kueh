'use client';

import { Trash2 } from 'lucide-react';
import { useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import type { AdminChatItem, AdminChatReviewStatus } from '@/types/admin-chats';
import { cn } from '@/utils';
import { formatJakartaDateTimeDisplay } from '@/utils/admin-promotions';

interface AdminChatLogCardProps {
  item: AdminChatItem;
  isSaving: boolean;
  onSaveReview: (
    id: string,
    payload: { reviewStatus: AdminChatReviewStatus; reviewNote: string | null },
  ) => void;
  onRequestDelete: (item: AdminChatItem) => void;
  className?: string;
}

function getReviewBadge(status: AdminChatReviewStatus): {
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

function getResponseBadge(status: AdminChatItem['responseStatus']): {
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

export function AdminChatLogCard({
  item,
  isSaving,
  onSaveReview,
  onRequestDelete,
  className,
}: AdminChatLogCardProps) {
  const [reviewStatus, setReviewStatus] = useState<AdminChatReviewStatus>(
    item.reviewStatus,
  );
  const [reviewNote, setReviewNote] = useState(item.reviewNote ?? '');

  const isDirty =
    reviewStatus !== item.reviewStatus ||
    reviewNote.trim() !== (item.reviewNote ?? '').trim();

  const reviewBadge = getReviewBadge(item.reviewStatus);
  const responseBadge = getResponseBadge(item.responseStatus);

  return (
    <li>
      <Card tone="surface" className={cn('admin-chat-card', className)}>
        <div className="admin-chat-card-header">
          <div className="admin-chat-card-meta">
            <span>{formatJakartaDateTimeDisplay(item.createdAt)}</span>
            <span>·</span>
            <span>{item.branchName ?? 'Tanpa cabang'}</span>
            {item.modelName ? (
              <>
                <span>·</span>
                <span>{item.modelName}</span>
              </>
            ) : null}
            <span>·</span>
            <span>{item.durationMs} ms</span>
            {item.toolsUsed.length > 0 ? (
              <>
                <span>·</span>
                <span>Tools: {item.toolsUsed.join(', ')}</span>
              </>
            ) : null}
          </div>

          <div className="admin-inline-actions">
            <Badge tone={responseBadge.tone}>{responseBadge.label}</Badge>
            <Badge tone={reviewBadge.tone}>{reviewBadge.label}</Badge>
          </div>
        </div>

        <div className="admin-chat-qa-grid">
          <div className="admin-chat-qa-block">
            <p className="admin-chat-qa-label">Pertanyaan User</p>
            <p className="admin-chat-qa-text">{item.userMessage}</p>
          </div>
          <div className="admin-chat-qa-block admin-chat-qa-block--assistant">
            <p className="admin-chat-qa-label">Jawaban AI (Ask Oma)</p>
            <p className="admin-chat-qa-text">{item.assistantResponse}</p>
          </div>
        </div>

        <div className="admin-chat-review-row">
          <Select
            aria-label={`Status evaluasi untuk log ${item.id}`}
            sizeVariant="compact"
            value={reviewStatus}
            onChange={(e) =>
              setReviewStatus(e.target.value as AdminChatReviewStatus)
            }
          >
            <option value="unreviewed">Belum Direview</option>
            <option value="good">Jawaban Baik</option>
            <option value="needs_improvement">Perlu Perbaikan</option>
            <option value="flagged">Ditandai (Flagged)</option>
          </Select>

          <Textarea
            rows={2}
            value={reviewNote}
            onChange={(e) => setReviewNote(e.target.value)}
            placeholder="Catatan evaluasi internal (mis. perlu tambah FAQ atau koreksi deskripsi produk)..."
            aria-label={`Catatan evaluasi untuk log ${item.id}`}
          />

          <div className="admin-chat-review-actions">
            <Button
              type="button"
              variant="primary"
              size="sm"
              disabled={!isDirty || isSaving}
              onClick={() =>
                onSaveReview(item.id, {
                  reviewStatus,
                  reviewNote: reviewNote.trim() || null,
                })
              }
            >
              <span>{isSaving ? 'Menyimpan…' : 'Simpan Evaluasi'}</span>
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              aria-label="Hapus log chat"
              disabled={isSaving}
              onClick={() => onRequestDelete(item)}
            >
              <Trash2 size={14} aria-hidden="true" />
            </Button>
          </div>
        </div>
      </Card>
    </li>
  );
}
