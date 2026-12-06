'use client';

import { Trash2 } from 'lucide-react';
import Image from 'next/image';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import type { CmsDraftFormState } from '@/types/admin-cms';
import { cn } from '@/utils';

type InstagramItem = CmsDraftFormState['instagramItems'][number];

interface AdminCmsInstagramItemCardProps {
  index: number;
  item: InstagramItem;
  getError: (field: string) => string | undefined;
  onChange: (next: InstagramItem) => void;
  onRemove: () => void;
  onUploadImage: (file: File | undefined) => void;
  className?: string;
}

export function AdminCmsInstagramItemCard({
  index,
  item,
  getError,
  onChange,
  onRemove,
  onUploadImage,
  className,
}: AdminCmsInstagramItemCardProps) {
  return (
    <Card tone="surface" className={cn('admin-subpanel', className)}>
      <div className="admin-card-head">
        <span className="text-sm font-semibold">Kartu #{index + 1}</span>
        <Button type="button" variant="ghost" size="sm" onClick={onRemove}>
          <Trash2 size={14} aria-hidden="true" />
          Hapus
        </Button>
      </div>

      {item.previewUrl ? (
        <div className="relative h-32 w-48 overflow-hidden rounded-[var(--radius-sm)] border border-[var(--border-sand)]">
          <Image
            src={item.previewUrl}
            alt={item.alt || `Instagram card ${index + 1}`}
            fill
            sizes="192px"
            unoptimized
            className="object-cover"
          />
        </div>
      ) : null}

      <div className="admin-form-grid admin-form-grid--two">
        <FormField
          id={`ig-upload-${index}`}
          label="Foto Kartu"
          error={getError(`items.${index}.image_path`)}
        >
          {(fieldProps) => (
            <input
              {...fieldProps}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              onChange={(e) => onUploadImage(e.target.files?.[0])}
            />
          )}
        </FormField>
        <FormField
          id={`ig-alt-${index}`}
          label="Alt & Judul Kartu"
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
          label="Tautan Postingan Instagram"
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
    </Card>
  );
}
