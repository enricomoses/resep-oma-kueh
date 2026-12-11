'use client';

import { RefreshCw, Trash2 } from 'lucide-react';
import { useState } from 'react';

import { ConfirmDialog } from '@/components/common/feedback/confirm-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Feedback } from '@/components/ui/feedback';
import { FormField } from '@/components/ui/form-field';
import { Select } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { useAdminChatDetailQuery } from '@/hooks/queries/use-admin-chats';
import type { AdminChatItem, AdminChatReviewStatus } from '@/types/admin-chats';
import type { AdminSessionProfile } from '@/types/auth';
import { cn } from '@/utils';
import { formatJakartaDateTimeDisplay } from '@/utils/admin-promotions';

import { getResponseBadge, getReviewBadge } from './admin-chat-badges';

const REVIEW_NOTE_MAX_LENGTH = 1000;

interface AdminChatDetailDialogProps {
  profile: AdminSessionProfile;
  chatId: string | null;
  isSaving: boolean;
  onClose: () => void;
  onSaveReview: (
    id: string,
    payload: { reviewStatus: AdminChatReviewStatus; reviewNote: string | null },
  ) => Promise<void>;
  onRequestDelete: (item: AdminChatItem) => void;
  className?: string;
}

interface AdminChatDetailBodyProps {
  chat: AdminChatItem;
  isSaving: boolean;
  onClose: () => void;
  onSaveReview: (
    id: string,
    payload: { reviewStatus: AdminChatReviewStatus; reviewNote: string | null },
  ) => Promise<void>;
  onRequestDelete: (item: AdminChatItem) => void;
}

function AdminChatDetailBody({
  chat,
  isSaving,
  onClose,
  onSaveReview,
  onRequestDelete,
}: AdminChatDetailBodyProps) {
  const [reviewStatus, setReviewStatus] = useState<AdminChatReviewStatus>(
    chat.reviewStatus,
  );
  const [reviewNote, setReviewNote] = useState(chat.reviewNote ?? '');
  const [confirmOpen, setConfirmOpen] = useState(false);

  const isDirty =
    reviewStatus !== chat.reviewStatus ||
    reviewNote.trim() !== (chat.reviewNote ?? '').trim();

  const responseBadge = getResponseBadge(chat.responseStatus);
  const reviewBadge = getReviewBadge(chat.reviewStatus);

  return (
    <div className="admin-chat-detail">
      <div className="admin-chat-detail-status-bar">
        <p className="admin-chat-detail-origin">
          <span>{formatJakartaDateTimeDisplay(chat.createdAt)}</span>
          <span aria-hidden="true">·</span>
          <span>{chat.branchName ?? 'Tanpa cabang'}</span>
        </p>
        <div className="admin-inline-actions">
          <Badge tone={responseBadge.tone}>{responseBadge.label}</Badge>
          <Badge tone={reviewBadge.tone}>{reviewBadge.label}</Badge>
        </div>
      </div>

      <dl className="admin-chat-telemetry">
        <div className="admin-chat-telemetry-item">
          <dt>Model</dt>
          <dd>{chat.modelName ?? 'Tidak tercatat'}</dd>
        </div>
        <div className="admin-chat-telemetry-item">
          <dt>Latensi</dt>
          <dd className="admin-chat-telemetry-num">{chat.durationMs} ms</dd>
        </div>
        <div className="admin-chat-telemetry-item">
          <dt>Operasi</dt>
          <dd>{chat.operation}</dd>
        </div>
        <div className="admin-chat-telemetry-item">
          <dt>Tools</dt>
          <dd>
            {chat.toolsUsed.length > 0
              ? chat.toolsUsed.join(', ')
              : 'Tanpa tool'}
          </dd>
        </div>
        {chat.reviewedAt ? (
          <div className="admin-chat-telemetry-item">
            <dt>Terakhir Direview</dt>
            <dd>{formatJakartaDateTimeDisplay(chat.reviewedAt)}</dd>
          </div>
        ) : null}
      </dl>

      <div className="admin-chat-transcript">
        <section
          className="admin-chat-message admin-chat-message--user"
          aria-label="Pertanyaan User"
        >
          <p className="admin-chat-message-role">Pertanyaan User</p>
          <p className="admin-chat-message-body">{chat.userMessage}</p>
        </section>

        <section
          className="admin-chat-message admin-chat-message--assistant"
          aria-label="Jawaban AI (Ask Oma)"
        >
          <p className="admin-chat-message-role">Jawaban AI (Ask Oma)</p>
          <div className="admin-chat-message-scroll">
            <p className="admin-chat-message-body">{chat.assistantResponse}</p>
          </div>
        </section>
      </div>

      <form
        className="admin-chat-eval-form"
        onSubmit={(event) => {
          event.preventDefault();
          if (!isDirty || isSaving) return;
          setConfirmOpen(true);
        }}
      >
        <div className="admin-chat-eval-header">
          <h3 className="admin-chat-eval-title">Evaluasi Kualitas Jawaban</h3>
          <span className="admin-chat-eval-counter" aria-live="polite">
            {reviewNote.length}/{REVIEW_NOTE_MAX_LENGTH}
          </span>
        </div>

        <div className="admin-chat-eval-fields">
          <FormField label="Status Evaluasi">
            {(props) => (
              <Select
                {...props}
                aria-label={`Status evaluasi untuk log ${chat.id}`}
                sizeVariant="compact"
                value={reviewStatus}
                disabled={isSaving}
                onChange={(event) =>
                  setReviewStatus(event.target.value as AdminChatReviewStatus)
                }
              >
                <option value="unreviewed">Belum Direview</option>
                <option value="good">Jawaban Baik</option>
                <option value="needs_improvement">Perlu Perbaikan</option>
                <option value="flagged">Ditandai (Flagged)</option>
              </Select>
            )}
          </FormField>

          <FormField
            label="Catatan Evaluasi Internal"
            helper="Catat jika perlu menambah FAQ, memperbaiki deskripsi produk, atau menyesuaikan prompt."
          >
            {(props) => (
              <Textarea
                {...props}
                rows={3}
                maxLength={REVIEW_NOTE_MAX_LENGTH}
                value={reviewNote}
                disabled={isSaving}
                onChange={(event) => setReviewNote(event.target.value)}
                placeholder="Mis. harga sudah akurat, atau perlu tambah FAQ pengiriman luar kota..."
                aria-label={`Catatan evaluasi untuk log ${chat.id}`}
                className="admin-chat-eval-textarea"
              />
            )}
          </FormField>
        </div>

        <div className="admin-chat-eval-footer">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="admin-chat-delete-btn"
            disabled={isSaving}
            aria-label="Hapus log chat"
            onClick={() => onRequestDelete(chat)}
          >
            <Trash2 size={15} aria-hidden="true" />
            <span>Hapus Log</span>
          </Button>

          <div className="admin-chat-eval-actions">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={isSaving}
              onClick={onClose}
            >
              Tutup
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={!isDirty || isSaving}
              loading={isSaving}
              loadingLabel="Menyimpan…"
            >
              Simpan
            </Button>
          </div>
        </div>
      </form>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={(nextOpen) => {
          if (!nextOpen && !isSaving) {
            setConfirmOpen(false);
          }
        }}
        title="Simpan evaluasi chat?"
        description="Status dan catatan evaluasi internal untuk percakapan ini akan disimpan."
        confirmLabel="Ya, Simpan"
        loadingLabel="Menyimpan…"
        isLoading={isSaving}
        onConfirm={() => {
          setConfirmOpen(false);
          void onSaveReview(chat.id, {
            reviewStatus,
            reviewNote: reviewNote.trim() || null,
          });
        }}
      />
    </div>
  );
}

export function AdminChatDetailDialog({
  profile,
  chatId,
  isSaving,
  onClose,
  onSaveReview,
  onRequestDelete,
  className,
}: AdminChatDetailDialogProps) {
  const isOpen = Boolean(chatId);
  const { data, isLoading, isError, refetch } = useAdminChatDetailQuery(
    profile,
    chatId,
  );

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title="Detail Percakapan AI"
      description="Tinjau percakapan lengkap Ask Oma dan simpan evaluasi internal."
      className={cn('admin-chat-detail-dialog', className)}
    >
      {isLoading ? (
        <div
          className="admin-chat-detail-loading"
          aria-busy="true"
          aria-label="Memuat detail percakapan"
        >
          <Skeleton className="admin-chat-skeleton-bar" />
          <Skeleton className="admin-chat-skeleton-block" />
          <Skeleton className="admin-chat-skeleton-block admin-chat-skeleton-block--tall" />
          <Skeleton className="admin-chat-skeleton-block" />
        </div>
      ) : isError || !data ? (
        <div className="admin-chat-detail-error">
          <Feedback
            tone="error"
            title="Gagal memuat detail log chat AI."
            announce
          >
            Periksa koneksi Anda atau coba muat ulang log percakapan ini.
          </Feedback>
          <div className="admin-chat-eval-actions">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={onClose}
            >
              Tutup
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() => void refetch()}
            >
              <RefreshCw size={14} aria-hidden="true" />
              <span>Coba Lagi</span>
            </Button>
          </div>
        </div>
      ) : (
        <AdminChatDetailBody
          key={`${data.id}:${data.updatedAt}`}
          chat={data}
          isSaving={isSaving}
          onClose={onClose}
          onSaveReview={onSaveReview}
          onRequestDelete={onRequestDelete}
        />
      )}
    </Dialog>
  );
}
