'use client';

import { Plus } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import type { CmsDraftFormState } from '@/types/admin-cms';
import { cn } from '@/utils';

import { AdminCmsInstagramItemCard } from './admin-cms-instagram-item-card';

interface AdminCmsInstagramEditorProps {
  form: CmsDraftFormState;
  isUploading: boolean;
  getError: (field: string) => string | undefined;
  onChangeForm: (next: CmsDraftFormState) => void;
  onUploadItemImage: (index: number, file: File | undefined) => void;
  className?: string;
}

export function AdminCmsInstagramEditor({
  form,
  isUploading,
  getError,
  onChangeForm,
  onUploadItemImage,
  className,
}: AdminCmsInstagramEditorProps) {
  return (
    <div className={cn('admin-cms-list-editor', className)}>
      <FormField
        id="cms-community-url"
        label="URL Profil Instagram"
        error={getError('url')}
        required
      >
        {(fieldProps) => (
          <Input
            {...fieldProps}
            type="url"
            value={form.instagramFeedUrl}
            onChange={(e) =>
              onChangeForm({
                ...form,
                instagramFeedUrl: e.target.value,
              })
            }
          />
        )}
      </FormField>

      <div className="admin-cms-list-head">
        <h4 className="admin-cms-list-title">
          Kartu Komunitas Terkurasi ({form.instagramItems.length})
        </h4>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() =>
            onChangeForm({
              ...form,
              instagramItems: [
                ...form.instagramItems,
                {
                  image_path: '',
                  alt: '',
                  href: 'https://www.instagram.com/resepoma.kueh/',
                  media_approved: true,
                  previewUrl: null,
                },
              ],
            })
          }
        >
          <Plus size={14} aria-hidden="true" />
          Tambah Kartu
        </Button>
      </div>
      {getError('items') ? (
        <p className="ui-field-error">{getError('items')}</p>
      ) : null}

      {form.instagramItems.map((item, idx) => (
        <AdminCmsInstagramItemCard
          key={idx}
          index={idx}
          item={item}
          isUploading={isUploading}
          getError={getError}
          onChange={(updated) => {
            const next = [...form.instagramItems];
            next[idx] = updated;
            onChangeForm({
              ...form,
              instagramItems: next,
            });
          }}
          onRemove={() =>
            onChangeForm({
              ...form,
              instagramItems: form.instagramItems.filter((_, i) => i !== idx),
            })
          }
          onUploadImage={(file) => onUploadItemImage(idx, file)}
        />
      ))}
    </div>
  );
}
