'use client';

import { MessageSquareQuote } from 'lucide-react';
import { useState } from 'react';

import { AdminHeaderActions } from '@/app/admin/(dashboard)/_components/admin-header-actions';
import { AdminSectionHeader } from '@/app/admin/(dashboard)/_components/admin-section-header';
import { ConfirmDialog } from '@/components/common/feedback/confirm-dialog';
import { EmptyState } from '@/components/common/feedback/empty-state';
import { Feedback } from '@/components/ui/feedback';
import { ADMIN_CATALOG_COPY } from '@/constants/admin-catalog.constant';
import { useAdminTestimonialsManager } from '@/hooks/use-admin-testimonials-manager';
import type {
  AdminTestimonialItem,
  AdminTestimonialListResponse,
} from '@/types/admin-cms';
import '@/styles/features/admin-testimonials.css';
import type { AdminSessionProfile } from '@/types/auth';
import { cn } from '@/utils';

import { AdminTestimonialDetailDialog } from './admin-testimonial-detail-dialog';
import { AdminTestimonialEditorDialog } from './admin-testimonial-editor-dialog';
import { AdminTestimonialPreviewCard } from './admin-testimonial-preview-card';
import { AdminTestimonialTable } from './admin-testimonial-table';

interface AdminTestimonialsViewProps {
  profile: AdminSessionProfile;
  initialData?: AdminTestimonialListResponse;
  className?: string;
}

/** Thin composition view for consent-gated testimonials management and public preview. */
export function AdminTestimonialsView({
  profile,
  initialData,
  className,
}: AdminTestimonialsViewProps) {
  const {
    items,
    publishedConsented,
    isFetching,
    refetch,
    editorOpen,
    setEditorOpen,
    form,
    setForm,
    archiveTarget,
    setArchiveTarget,
    actionError,
    fieldErrors,
    isSaving,
    isArchiving,
    openCreate,
    openEdit,
    handleSubmit,
    handlePublish,
    handleConfirmArchive,
  } = useAdminTestimonialsManager({
    profile,
    initialData,
  });

  const [detailTarget, setDetailTarget] = useState<AdminTestimonialItem | null>(
    null,
  );

  return (
    <section
      className={cn('admin-section admin-testi-section', className)}
      aria-labelledby="admin-testimonials-title"
    >
      <AdminSectionHeader
        titleId="admin-testimonials-title"
        title={ADMIN_CATALOG_COPY.TESTIMONIALS.TITLE}
        description={ADMIN_CATALOG_COPY.TESTIMONIALS.SUBTITLE}
        actions={
          <AdminHeaderActions
            onRefresh={() => void refetch()}
            refreshLabel={ADMIN_CATALOG_COPY.TESTIMONIALS.REFRESH}
            isRefreshing={isFetching}
            onAdd={openCreate}
            addLabel={ADMIN_CATALOG_COPY.TESTIMONIALS.ADD_BUTTON}
          />
        }
      />

      <Feedback
        tone="info"
        title={ADMIN_CATALOG_COPY.TESTIMONIALS.EVIDENCE_PRIVACY_NOTE}
      />

      {actionError ? (
        <Feedback tone="error" title={actionError} announce />
      ) : null}

      <AdminTestimonialPreviewCard publishedConsented={publishedConsented} />

      {items.length === 0 ? (
        <EmptyState
          tone="cream"
          icon={
            <MessageSquareQuote
              size={24}
              strokeWidth={1.65}
              aria-hidden="true"
            />
          }
          title={ADMIN_CATALOG_COPY.TESTIMONIALS.EMPTY}
        />
      ) : (
        <AdminTestimonialTable
          items={items}
          onViewDetail={setDetailTarget}
          onEdit={openEdit}
          onPublish={(target) => void handlePublish(target)}
          onArchive={setArchiveTarget}
        />
      )}

      <AdminTestimonialDetailDialog
        item={detailTarget}
        onOpenChange={(open) => {
          if (!open) setDetailTarget(null);
        }}
        onEdit={openEdit}
      />

      <AdminTestimonialEditorDialog
        open={editorOpen}
        onOpenChange={setEditorOpen}
        form={form}
        onFormChange={setForm}
        fieldErrors={fieldErrors}
        isSaving={isSaving}
        onSubmit={handleSubmit}
      />

      <ConfirmDialog
        open={Boolean(archiveTarget)}
        onOpenChange={(open) => {
          if (!open) setArchiveTarget(null);
        }}
        title={ADMIN_CATALOG_COPY.TESTIMONIALS.ARCHIVE_CONFIRM_TITLE}
        description={ADMIN_CATALOG_COPY.TESTIMONIALS.ARCHIVE_CONFIRM_DESC}
        confirmLabel={ADMIN_CATALOG_COPY.TESTIMONIALS.ARCHIVE_CONFIRM_SUBMIT}
        cancelLabel="Batal"
        isLoading={isArchiving}
        loadingLabel="Mengarsipkan..."
        onConfirm={() => void handleConfirmArchive()}
        actionsClassName="admin-inline-actions"
      />
    </section>
  );
}
