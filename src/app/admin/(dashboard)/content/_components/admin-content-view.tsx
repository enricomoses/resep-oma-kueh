'use client';

import { useCallback } from 'react';

import { AdminRefreshButton } from '@/app/admin/(dashboard)/_components/admin-refresh-button';
import { AdminSectionHeader } from '@/app/admin/(dashboard)/_components/admin-section-header';
import { Feedback } from '@/components/ui/feedback';
import { ADMIN_CATALOG_COPY } from '@/constants/admin-catalog.constant';
import { useAdminContentManager } from '@/hooks/use-admin-content-manager';
import type { AdminCmsListResponse } from '@/types/admin-cms';
import '@/styles/features/admin-cms.css';
import type { AdminSessionProfile } from '@/types/auth';
import type { PublicCmsKey } from '@/types/content';
import { cn } from '@/utils';

import { AdminCmsEntryEditor } from './admin-cms-entry-editor';
import { AdminCmsKeyList } from './admin-cms-key-list';

interface AdminContentViewProps {
  profile: AdminSessionProfile;
  initialData?: AdminCmsListResponse;
  className?: string;
}

/** CMS content management view for editing & publishing storefront entries. */
export function AdminContentView({
  profile,
  initialData,
  className,
}: AdminContentViewProps) {
  const {
    entries,
    activeEntry,
    currentForm,
    setFormState,
    isRefreshing,
    isUploading,
    savingStatus,
    actionError,
    rootError,
    handleSelectKey,
    handleRefresh,
    handleMainImageUpload,
    handleInstagramImageUpload,
    handleSave,
    getError,
  } = useAdminContentManager({ profile, initialData });

  const onSelectKey = useCallback(
    (key: PublicCmsKey) => {
      handleSelectKey(key);

      if (typeof window !== 'undefined' && window.scrollY > 0) {
        const prefersReducedMotion = window.matchMedia(
          '(prefers-reduced-motion: reduce)',
        ).matches;
        window.scrollTo({
          top: 0,
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
        });
      }
    },
    [handleSelectKey],
  );

  return (
    <section
      className={cn('admin-section admin-cms-section', className)}
      aria-labelledby="admin-content-title"
    >
      <AdminSectionHeader
        title={ADMIN_CATALOG_COPY.CMS.TITLE}
        description={ADMIN_CATALOG_COPY.CMS.SUBTITLE}
        titleId="admin-content-title"
        actions={
          <div className="admin-inline-actions">
            <AdminRefreshButton
              onClick={() => void handleRefresh()}
              label={ADMIN_CATALOG_COPY.CMS.REFRESH}
              isRefreshing={isRefreshing}
            />
          </div>
        }
      />

      {actionError ? (
        <Feedback tone="error" title={actionError} announce>
          {rootError ? <p>{rootError}</p> : null}
        </Feedback>
      ) : null}

      <div className="admin-cms-layout">
        <AdminCmsKeyList
          entries={entries}
          activeKey={currentForm?.key}
          onSelectKey={onSelectKey}
        />

        <AdminCmsEntryEditor
          activeEntry={activeEntry}
          form={currentForm}
          isUploading={isUploading}
          savingStatus={savingStatus}
          getError={getError}
          onChangeForm={setFormState}
          onMainImageUpload={(file) => void handleMainImageUpload(file)}
          onInstagramImageUpload={(idx, file) =>
            void handleInstagramImageUpload(idx, file)
          }
          onSave={handleSave}
        />
      </div>
    </section>
  );
}
