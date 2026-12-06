'use client';

import { Tag } from 'lucide-react';

import { AdminHeaderActions } from '@/app/admin/(dashboard)/_components/admin-header-actions';
import { AdminSectionHeader } from '@/app/admin/(dashboard)/_components/admin-section-header';
import { ConfirmDialog } from '@/components/common/feedback/confirm-dialog';
import { Feedback } from '@/components/ui/feedback';
import { ADMIN_CATALOG_COPY } from '@/constants/admin-catalog.constant';
import { PROMOTION_COPY } from '@/constants/promotion.constant';
import { useAdminPromotionsManager } from '@/hooks/use-admin-promotions-manager';
import '@/styles/features/admin-promotions.css';
import type { AdminSessionProfile } from '@/types/auth';
import type { AdminPromotionsListResponse } from '@/types/promotion';
import { cn } from '@/utils';

import { AdminPromotionFormCard } from './admin-promotion-form-card';
import { AdminPromotionListSection } from './admin-promotion-list-section';
import { AdminShippingBannerCard } from './admin-shipping-banner-card';

interface AdminPromotionsViewProps {
  profile: AdminSessionProfile;
  initialData?: AdminPromotionsListResponse;
  className?: string;
}

/** Thin composition view for managing promotions and shipping info banners. */
export function AdminPromotionsView({
  profile,
  initialData,
  className,
}: AdminPromotionsViewProps) {
  const {
    promotions,
    references,
    previewExamples,
    isFetching,
    isError,
    refetch,
    formOpen,
    setFormOpen,
    formState,
    setFormState,
    slugTouched,
    setSlugTouched,
    formError,
    fieldErrors,
    uploadError,
    isUploadingBanner,
    archiveTarget,
    setArchiveTarget,
    bannerForm,
    setBannerForm,
    bannerError,
    isSaving,
    isArchiving,
    isSavingBanner,
    openCreateForm,
    openEditForm,
    handleBannerFileChange,
    handleSavePromotion,
    handleConfirmArchive,
    handleSaveShippingBanner,
  } = useAdminPromotionsManager({
    profile,
    initialData,
  });

  return (
    <section className={cn('admin-section admin-promo-section', className)}>
      <AdminSectionHeader
        title={ADMIN_CATALOG_COPY.PROMOTIONS.TITLE}
        description={ADMIN_CATALOG_COPY.PROMOTIONS.SUBTITLE}
        actions={
          <AdminHeaderActions
            onRefresh={() => void refetch()}
            refreshLabel={ADMIN_CATALOG_COPY.PROMOTIONS.REFRESH}
            isRefreshing={isFetching}
            onAdd={openCreateForm}
            addLabel={ADMIN_CATALOG_COPY.PROMOTIONS.ADD_BUTTON}
          />
        }
      />

      {formError && !formOpen ? (
        <Feedback tone="error" title={formError} announce />
      ) : null}
      {isError ? (
        <Feedback
          tone="error"
          title="Gagal memuat daftar promosi admin."
          announce
        />
      ) : null}

      <AdminShippingBannerCard
        form={bannerForm}
        setForm={setBannerForm}
        error={bannerError}
        isSaving={isSavingBanner}
        onSave={() => void handleSaveShippingBanner()}
      />

      {formOpen ? (
        <AdminPromotionFormCard
          formState={formState}
          setFormState={setFormState}
          slugTouched={slugTouched}
          setSlugTouched={setSlugTouched}
          formError={formError}
          fieldErrors={fieldErrors}
          uploadError={uploadError}
          isUploadingBanner={isUploadingBanner}
          isSaving={isSaving}
          references={references}
          previewExamples={previewExamples}
          onBannerFileChange={(file) => void handleBannerFileChange(file)}
          onSave={() => void handleSavePromotion()}
          onClose={() => setFormOpen(false)}
        />
      ) : null}

      <AdminPromotionListSection
        promotions={promotions}
        onEdit={openEditForm}
        onArchive={setArchiveTarget}
      />

      <ConfirmDialog
        open={Boolean(archiveTarget)}
        onOpenChange={(open) => {
          if (!open) setArchiveTarget(null);
        }}
        title={ADMIN_CATALOG_COPY.PROMOTIONS.ARCHIVE_CONFIRM_TITLE}
        description={ADMIN_CATALOG_COPY.PROMOTIONS.ARCHIVE_CONFIRM_DESC}
        cancelLabel="Batal"
        confirmLabel={ADMIN_CATALOG_COPY.PROMOTIONS.ARCHIVE_CONFIRM_SUBMIT}
        loadingLabel="Mengarsipkan..."
        isLoading={isArchiving}
        onConfirm={() => void handleConfirmArchive()}
      />

      <p className="admin-promo-footnote">
        <Tag size={14} aria-hidden="true" />
        <span>{PROMOTION_COPY.NON_STACKABLE_NOTE}</span>
      </p>
    </section>
  );
}
