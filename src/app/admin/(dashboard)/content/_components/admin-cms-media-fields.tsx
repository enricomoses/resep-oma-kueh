'use client';

import { Checkbox } from '@/components/ui/checkbox';
import { FileUpload } from '@/components/ui/file-upload';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import type { CmsDraftFormState } from '@/types/admin-cms';
import { cn } from '@/utils';

interface AdminCmsMediaFieldsProps {
  form: CmsDraftFormState;
  isUploading: boolean;
  getError: (field: string) => string | undefined;
  onChangeForm: (next: CmsDraftFormState) => void;
  onUploadFile: (file: File | undefined) => void;
  className?: string;
}

/** Single-image upload, alt text, and publication approval fieldset for CMS entries. */
export function AdminCmsMediaFields({
  form,
  isUploading,
  getError,
  onChangeForm,
  onUploadFile,
  className,
}: AdminCmsMediaFieldsProps) {
  const isHero = form.key === 'home.hero';

  return (
    <div className={cn('admin-cms-media-section', className)}>
      <FormField
        id="cms-image-upload"
        label={isHero ? 'Foto Hero' : 'Foto'}
        required={isHero}
        error={getError('image_path')}
      >
        {(fieldProps) => (
          <FileUpload
            {...fieldProps}
            previewUrl={form.previewUrl}
            previewAlt={
              form.imageAlt || (isHero ? 'Foto hero beranda' : 'Foto konten')
            }
            isUploading={isUploading}
            error={Boolean(getError('image_path'))}
            onFileSelect={onUploadFile}
            onRemove={
              form.imagePath || form.previewUrl
                ? () =>
                    onChangeForm({
                      ...form,
                      imagePath: '',
                      previewUrl: null,
                      mediaApproved: false,
                    })
                : undefined
            }
          />
        )}
      </FormField>

      <FormField
        id="cms-image-alt"
        label="Teks Alt"
        error={getError('image_alt')}
      >
        {(fieldProps) => (
          <Input
            {...fieldProps}
            value={form.imageAlt}
            placeholder="Deskripsi singkat isi foto untuk aksesibilitas"
            onChange={(e) =>
              onChangeForm({
                ...form,
                imageAlt: e.target.value,
              })
            }
          />
        )}
      </FormField>

      <Checkbox
        checked={form.mediaApproved}
        onChange={(e) =>
          onChangeForm({
            ...form,
            mediaApproved: e.target.checked,
          })
        }
        label="Setujui foto untuk dipublikasikan"
      />
    </div>
  );
}
