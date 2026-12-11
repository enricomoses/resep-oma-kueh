'use client';

import { Trash2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { FileUpload } from '@/components/ui/file-upload';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import type { CmsDraftFormState } from '@/types/admin-cms';
import { cn } from '@/utils';

type InstagramItem = CmsDraftFormState['instagramItems'][number];

interface AdminCmsInstagramItemCardProps {
  index: number;
  item: InstagramItem;
  isUploading: boolean;
  getError: (field: string) => string | undefined;
  onChange: (next: InstagramItem) => void;
  onRemove: () => void;
  onUploadImage: (file: File | undefined) => void;
  className?: string;
}

/** Editor fieldset for a single curated Instagram community post item. */
export function AdminCmsInstagramItemCard({
  index,
  item,
  isUploading,
  getError,
  onChange,
  onRemove,
  onUploadImage,
  className,
}: AdminCmsInstagramItemCardProps) {
  return (
    <div className={cn('admin-cms-item-block', className)}>
      <div className="admin-cms-item-head">
        <span className="admin-cms-item-label">Kartu #{index + 1}</span>
        <Button type="button" variant="ghost" size="sm" onClick={onRemove}>
          <Trash2 size={14} aria-hidden="true" />
          Hapus
        </Button>
      </div>

      <FormField
        id={`ig-upload-${index}`}
        label="Foto"
        error={getError(`items.${index}.image_path`)}
      >
        {(fieldProps) => (
          <FileUpload
            {...fieldProps}
            previewUrl={item.previewUrl}
            previewAlt={item.alt || `Foto Instagram #${index + 1}`}
            isUploading={isUploading}
            error={Boolean(getError(`items.${index}.image_path`))}
            onFileSelect={onUploadImage}
            onRemove={
              item.image_path || item.previewUrl
                ? () =>
                    onChange({
                      ...item,
                      image_path: '',
                      previewUrl: null,
                    })
                : undefined
            }
          />
        )}
      </FormField>

      <div className="admin-form-grid admin-form-grid--two">
        <FormField
          id={`ig-alt-${index}`}
          label="Teks Alt & Judul"
          error={getError(`items.${index}.alt`)}
          required
        >
          {(fieldProps) => (
            <Input
              {...fieldProps}
              value={item.alt}
              onChange={(e) => onChange({ ...item, alt: e.target.value })}
            />
          )}
        </FormField>
        <FormField
          id={`ig-href-${index}`}
          label="Tautan Instagram"
          error={getError(`items.${index}.href`)}
          required
        >
          {(fieldProps) => (
            <Input
              {...fieldProps}
              type="url"
              value={item.href}
              onChange={(e) => onChange({ ...item, href: e.target.value })}
            />
          )}
        </FormField>
      </div>
    </div>
  );
}
