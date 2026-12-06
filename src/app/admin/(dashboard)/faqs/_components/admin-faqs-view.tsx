'use client';

import { CircleHelp } from 'lucide-react';
import { useMemo, useState } from 'react';

import { AdminHeaderActions } from '@/app/admin/(dashboard)/_components/admin-header-actions';
import { AdminSectionHeader } from '@/app/admin/(dashboard)/_components/admin-section-header';
import { ConfirmDialog } from '@/components/common/feedback/confirm-dialog';
import { EmptyState } from '@/components/common/feedback/empty-state';
import { Card } from '@/components/ui/card';
import { Feedback } from '@/components/ui/feedback';
import { ADMIN_CATALOG_COPY } from '@/constants/admin-catalog.constant';
import { useAdminFaqsManager } from '@/hooks/use-admin-faqs-manager';
import type { AdminFaqListResponse } from '@/types/admin-cms';
import '@/styles/features/admin-faqs.css';
import type { AdminSessionProfile } from '@/types/auth';
import { cn } from '@/utils';

import { AdminFaqCard } from './admin-faq-card';
import { AdminFaqEditorDialog } from './admin-faq-editor-dialog';
import { AdminFaqToolbar } from './admin-faq-toolbar';

interface AdminFaqsViewProps {
  profile: AdminSessionProfile;
  initialData?: AdminFaqListResponse;
  className?: string;
}

/** Thin composition view for FAQ status filtering and CRUD dialogs. */
export function AdminFaqsView({
  profile,
  initialData,
  className,
}: AdminFaqsViewProps) {
  const {
    totalCount,
    visibleItems,
    isFetching,
    refetch,
    statusFilter,
    setStatusFilter,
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
    handleQuickPublish,
    handleConfirmArchive,
  } = useAdminFaqsManager({
    profile,
    initialData,
  });

  const [searchQuery, setSearchQuery] = useState('');

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return visibleItems;
    return visibleItems.filter(
      (item) =>
        item.question.toLowerCase().includes(query) ||
        item.answer.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query),
    );
  }, [searchQuery, visibleItems]);

  return (
    <section
      className={cn('admin-section admin-faq-section', className)}
      aria-labelledby="admin-faqs-title"
    >
      <AdminSectionHeader
        titleId="admin-faqs-title"
        title={ADMIN_CATALOG_COPY.FAQS.TITLE}
        description={ADMIN_CATALOG_COPY.FAQS.SUBTITLE}
        actions={
          <AdminHeaderActions
            onRefresh={() => void refetch()}
            refreshLabel={ADMIN_CATALOG_COPY.FAQS.REFRESH}
            isRefreshing={isFetching}
            onAdd={openCreate}
            addLabel={ADMIN_CATALOG_COPY.FAQS.ADD_BUTTON}
          />
        }
      />

      {actionError ? (
        <Feedback tone="error" title={actionError} announce />
      ) : null}

      <AdminFaqToolbar
        searchQuery={searchQuery}
        onSearchQueryChange={setSearchQuery}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        totalCount={totalCount}
      />

      {filteredItems.length === 0 ? (
        <EmptyState
          tone="cream"
          icon={<CircleHelp size={24} strokeWidth={1.65} aria-hidden="true" />}
          title={ADMIN_CATALOG_COPY.FAQS.EMPTY}
        />
      ) : (
        <Card tone="surface" className="admin-faq-panel">
          <ul className="admin-faq-list">
            {filteredItems.map((item) => (
              <AdminFaqCard
                key={item.id}
                item={item}
                onEdit={openEdit}
                onPublish={(target) => void handleQuickPublish(target)}
                onArchive={setArchiveTarget}
              />
            ))}
          </ul>
        </Card>
      )}

      <AdminFaqEditorDialog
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
        title={ADMIN_CATALOG_COPY.FAQS.ARCHIVE_CONFIRM_TITLE}
        description={ADMIN_CATALOG_COPY.FAQS.ARCHIVE_CONFIRM_DESC}
        confirmLabel={ADMIN_CATALOG_COPY.FAQS.ARCHIVE_CONFIRM_SUBMIT}
        cancelLabel="Batal"
        isLoading={isArchiving}
        loadingLabel="Mengarsipkan..."
        onConfirm={() => void handleConfirmArchive()}
        actionsClassName="admin-inline-actions"
      />
    </section>
  );
}
