'use client';

import { type FormEvent, useState } from 'react';

import { ConfirmDialog } from '@/components/common/feedback/confirm-dialog';
import { useAdminProductEditorManager } from '@/hooks/use-admin-product-editor-manager';
import type { AdminProductEditorAggregate } from '@/types/admin-catalog';
import '@/styles/features/admin-product-editor.css';
import type { AdminSessionProfile } from '@/types/auth';
import { cn } from '@/utils';

import { AdminProductBasicCard } from './admin-product-basic-card';
import { AdminProductBundleSection } from './admin-product-bundle-section';
import { AdminProductCategoriesCard } from './admin-product-categories-card';
import { AdminProductDietarySection } from './admin-product-dietary-section';
import { AdminProductEditorErrorBanner } from './admin-product-editor-error-banner';
import { AdminProductEditorHeader } from './admin-product-editor-header';
import { AdminProductEditorPreviewAside } from './admin-product-editor-preview-aside';
import { AdminProductEditorSavebar } from './admin-product-editor-savebar';
import { AdminProductImagesSection } from './admin-product-images-section';
import { AdminProductVariantsSection } from './admin-product-variants-section';

interface AdminProductEditorViewProps {
  profile: AdminSessionProfile;
  productId: string;
  initialAggregate: AdminProductEditorAggregate;
  className?: string;
}

/** Thin composition view for editing full product configuration and live preview. */
export function AdminProductEditorView({
  profile,
  productId,
  initialAggregate,
  className,
}: AdminProductEditorViewProps) {
  const {
    aggregate,
    formState,
    setFormState,
    previewUrlsByImageId,
    fieldErrors,
    saveError,
    errorEntries,
    isConflictError,
    isFetching,
    isSaving,
    persistedVariantIds,
    branchOfferCountByVariantId,
    livePreviewDto,
    toggleCategory,
    setPrimaryCategory,
    updateVariants,
    updateVariantAt,
    updateImages,
    submitConfiguration,
    handleReloadLatest,
  } = useAdminProductEditorManager({
    profile,
    productId,
    initialAggregate,
  });

  const [confirmMode, setConfirmMode] = useState<'save' | 'published' | null>(
    null,
  );

  function handleRequestSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setConfirmMode('save');
  }

  async function handleConfirmSubmit() {
    if (!confirmMode) return;
    const mode = confirmMode;
    setConfirmMode(null);
    if (mode === 'published') {
      await submitConfiguration('published');
    } else {
      await submitConfiguration();
    }
  }

  return (
    <section className={cn('admin-section', className)}>
      <AdminProductEditorHeader
        productName={aggregate.product.name}
        productSlug={aggregate.product.slug}
        status={formState.status}
        expectedUpdatedAt={formState.expectedUpdatedAt}
        isFetching={isFetching}
        onReloadLatest={() => void handleReloadLatest()}
      />

      <AdminProductEditorErrorBanner
        saveError={saveError}
        isConflictError={isConflictError}
        errorEntries={errorEntries}
        onReloadLatest={() => void handleReloadLatest()}
      />

      <div className="admin-editor-layout">
        <form
          onSubmit={handleRequestSave}
          className="admin-editor-main"
          noValidate
        >
          <AdminProductBasicCard
            slug={aggregate.product.slug}
            formState={formState}
            setFormState={setFormState}
            fieldErrors={fieldErrors}
          />

          <AdminProductCategoriesCard
            referenceCategories={aggregate.referenceData.categories}
            assignedCategories={formState.categories}
            errorMessage={fieldErrors.categories?.[0]}
            onToggleCategory={toggleCategory}
            onSetPrimaryCategory={setPrimaryCategory}
          />

          <AdminProductVariantsSection
            productType={formState.productType}
            variants={formState.variants}
            persistedVariantIds={persistedVariantIds}
            branchOfferCountByVariantId={branchOfferCountByVariantId}
            fieldErrors={fieldErrors}
            onChange={updateVariants}
          />

          <AdminProductImagesSection
            images={formState.images}
            previewUrlByImageId={previewUrlsByImageId}
            variants={formState.variants}
            fieldErrors={fieldErrors}
            onChange={updateImages}
          />

          {formState.productType === 'bundle' ? (
            <AdminProductBundleSection
              productId={productId}
              variants={formState.variants}
              componentVariants={aggregate.referenceData.componentVariants}
              fieldErrors={fieldErrors}
              onChangeVariant={updateVariantAt}
            />
          ) : null}

          <AdminProductDietarySection
            variants={formState.variants}
            referenceDietaryTags={aggregate.referenceData.dietaryTags}
            referenceAllergens={aggregate.referenceData.allergens}
            fieldErrors={fieldErrors}
            onChangeVariant={updateVariantAt}
          />

          <AdminProductEditorSavebar
            isSaving={isSaving}
            onSaveAndPublish={() => setConfirmMode('published')}
          />
        </form>

        <AdminProductEditorPreviewAside
          product={livePreviewDto.cardProduct}
          previewImageUrl={livePreviewDto.previewImageUrl}
        />
      </div>

      <ConfirmDialog
        open={confirmMode !== null}
        onOpenChange={(open) => {
          if (!open && !isSaving) {
            setConfirmMode(null);
          }
        }}
        title={
          confirmMode === 'published'
            ? 'Publikasikan produk ini?'
            : 'Simpan perubahan produk?'
        }
        description={
          confirmMode === 'published'
            ? `Konfigurasi "${aggregate.product.name}" akan disimpan dan dipublikasikan ke katalog.`
            : `Perubahan konfigurasi "${aggregate.product.name}" akan langsung disimpan.`
        }
        confirmLabel={
          confirmMode === 'published' ? 'Ya, Publikasikan' : 'Ya, Simpan'
        }
        loadingLabel={
          confirmMode === 'published' ? 'Mempublikasikan...' : 'Menyimpan...'
        }
        isLoading={isSaving}
        onConfirm={() => void handleConfirmSubmit()}
      />
    </section>
  );
}
