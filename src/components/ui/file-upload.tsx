'use client';

import { ImagePlus, Replace, Trash2 } from 'lucide-react';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent, DragEvent } from 'react';

import { Button } from '@/components/ui/button';
import { cn } from '@/utils';

interface FileUploadProps {
  id: string;
  accept?: string;
  previewUrl?: string | null;
  previewAlt?: string;
  isUploading?: boolean;
  disabled?: boolean;
  error?: boolean;
  'aria-describedby'?: string;
  'aria-invalid'?: boolean;
  required?: boolean;
  hint?: string;
  emptyTitle?: string;
  replaceLabel?: string;
  removeLabel?: string;
  onFileSelect: (file: File | undefined) => void;
  onRemove?: () => void;
  className?: string;
}

/** Accessible drag-and-drop image upload control with instant preview and loading bar. */
export function FileUpload({
  id,
  accept = 'image/jpeg,image/png,image/webp,image/avif',
  previewUrl,
  previewAlt = 'Pratinjau foto',
  isUploading = false,
  disabled = false,
  error = false,
  'aria-describedby': ariaDescribedBy,
  'aria-invalid': ariaInvalid,
  required,
  hint = 'JPG, PNG, WebP, atau AVIF · Maks. 4 MB',
  emptyTitle = 'Pilih foto atau seret ke sini',
  replaceLabel = 'Ganti Foto',
  removeLabel = 'Hapus',
  onFileSelect,
  onRemove,
  className,
}: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const dragDepthRef = useRef(0);
  const [isDragging, setIsDragging] = useState(false);
  const [localPreviewUrl, setLocalPreviewUrl] = useState<string | null>(null);

  const isDisabled = disabled || isUploading;
  const isInvalid = Boolean(error || ariaInvalid);
  const activePreviewUrl = (isUploading ? localPreviewUrl : null) ?? previewUrl;

  useEffect(() => {
    return () => {
      if (localPreviewUrl) {
        URL.revokeObjectURL(localPreviewUrl);
      }
    };
  }, [localPreviewUrl]);

  function selectFile(file: File | undefined) {
    if (!file) return;
    if (localPreviewUrl) {
      URL.revokeObjectURL(localPreviewUrl);
    }
    if (file.type.startsWith('image/')) {
      setLocalPreviewUrl(URL.createObjectURL(file));
    }
    onFileSelect(file);
  }

  function handleInputChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    selectFile(file);
  }

  function handleDragEnter(event: DragEvent<HTMLElement>) {
    event.preventDefault();
    if (isDisabled) return;
    dragDepthRef.current += 1;
    if (!isDragging) {
      setIsDragging(true);
    }
  }

  function handleDragOver(event: DragEvent<HTMLElement>) {
    event.preventDefault();
    if (!isDisabled && !isDragging) {
      setIsDragging(true);
    }
  }

  function handleDragLeave(event: DragEvent<HTMLElement>) {
    event.preventDefault();
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
    if (dragDepthRef.current === 0 && isDragging) {
      setIsDragging(false);
    }
  }

  function handleDrop(event: DragEvent<HTMLElement>) {
    event.preventDefault();
    dragDepthRef.current = 0;
    setIsDragging(false);
    if (isDisabled) return;
    const file = event.dataTransfer.files?.[0];
    selectFile(file);
  }

  const loadingBar = isUploading ? (
    <div
      className="ui-upload-progress"
      role="progressbar"
      aria-busy="true"
      aria-label="Mengunggah"
    >
      <div className="ui-upload-progress-bar" />
    </div>
  ) : null;

  return (
    <div className={cn('ui-upload', className)}>
      <input
        ref={inputRef}
        id={id}
        type="file"
        accept={accept}
        disabled={isDisabled}
        required={required && !previewUrl}
        aria-describedby={ariaDescribedBy}
        aria-invalid={isInvalid || undefined}
        onChange={handleInputChange}
        className="sr-only"
      />

      {activePreviewUrl ? (
        <div
          onDragEnter={handleDragEnter}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={cn(
            'ui-upload-preview',
            isDragging && 'ui-upload-preview--dragging',
            isInvalid && 'ui-upload-preview--invalid',
          )}
        >
          <div className="ui-upload-thumb">
            <Image
              src={activePreviewUrl}
              alt={previewAlt}
              fill
              sizes="160px"
              unoptimized
              className="object-cover"
            />
          </div>
          <div className="ui-upload-preview-body">
            <p className="ui-upload-hint">{hint}</p>
            <div className="ui-upload-preview-actions">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={isDisabled}
                onClick={() => inputRef.current?.click()}
              >
                <Replace size={14} aria-hidden="true" />
                <span>{replaceLabel}</span>
              </Button>
              {onRemove ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={isDisabled}
                  onClick={onRemove}
                >
                  <Trash2 size={14} aria-hidden="true" />
                  <span>{removeLabel}</span>
                </Button>
              ) : null}
            </div>
          </div>
          {loadingBar}
        </div>
      ) : (
        <label
          htmlFor={id}
          onDragEnter={handleDragEnter}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={cn(
            'ui-upload-dropzone',
            isDragging && 'ui-upload-dropzone--dragging',
            isDisabled && 'ui-upload-dropzone--disabled',
            isInvalid && 'ui-upload-dropzone--invalid',
          )}
        >
          <span className="ui-upload-icon" aria-hidden="true">
            <ImagePlus size={20} strokeWidth={1.75} />
          </span>
          <span className="ui-upload-copy">
            <span className="ui-upload-title">{emptyTitle}</span>
            <span className="ui-upload-hint">{hint}</span>
          </span>
          {loadingBar}
        </label>
      )}
    </div>
  );
}
