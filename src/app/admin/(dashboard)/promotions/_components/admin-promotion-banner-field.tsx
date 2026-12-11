'use client';

import { FileUpload } from '@/components/ui/file-upload';
import { FormField } from '@/components/ui/form-field';

interface AdminPromotionBannerFieldProps {
  bannerPreviewUrl: string | null;
  bannerImagePath: string | null;
  isUploading: boolean;
  uploadError: string | null;
  onFileChange: (file: File | null) => void;
  onRemoveBanner: () => void;
}

/** Upload dropzone, live preview, clear action, and error hint for optional promotion banners. */
export function AdminPromotionBannerField({
  bannerPreviewUrl,
  bannerImagePath,
  isUploading,
  uploadError,
  onFileChange,
  onRemoveBanner,
}: AdminPromotionBannerFieldProps) {
  return (
    <FormField
      id="promo-banner-upload"
      label="Banner Promosi (Opsional)"
      error={uploadError ?? undefined}
    >
      {(fieldProps) => (
        <FileUpload
          {...fieldProps}
          accept="image/png,image/jpeg,image/webp"
          previewUrl={bannerPreviewUrl}
          previewAlt="Pratinjau banner promosi"
          hint="JPG, PNG, atau WebP · Maks. 4 MB"
          isUploading={isUploading}
          error={Boolean(uploadError)}
          onFileSelect={(file) => onFileChange(file ?? null)}
          onRemove={
            bannerPreviewUrl || bannerImagePath ? onRemoveBanner : undefined
          }
        />
      )}
    </FormField>
  );
}
