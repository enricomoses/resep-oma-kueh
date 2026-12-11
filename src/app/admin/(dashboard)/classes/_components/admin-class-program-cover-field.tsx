'use client';

import type { Dispatch, SetStateAction } from 'react';

import { FileUpload } from '@/components/ui/file-upload';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import type { ProgramFormState } from '@/types/classes';

interface AdminClassProgramCoverFieldProps {
  form: ProgramFormState;
  setForm: Dispatch<SetStateAction<ProgramFormState>>;
  coverAltError?: string;
  isBusy: boolean;
  isUploading: boolean;
  onUploadCover: (file: File | null) => void;
}

/** Cover photo upload, thumbnail preview, alt text, consent check, and owner review toggles. */
export function AdminClassProgramCoverField({
  form,
  setForm,
  coverAltError,
  isBusy,
  isUploading,
  onUploadCover,
}: AdminClassProgramCoverFieldProps) {
  return (
    <div className="admin-classes-cover-fields">
      <FormField id="class-program-cover-upload" label="Foto Sampul Kelas">
        {(fieldProps) => (
          <FileUpload
            {...fieldProps}
            accept="image/jpeg,image/png,image/webp"
            previewUrl={form.clearCover ? null : form.coverPreviewUrl}
            previewAlt={
              form.coverAltText || form.title || 'Preview sampul kelas'
            }
            hint="JPG, PNG, atau WebP · Maks. 4 MB"
            isUploading={isUploading}
            disabled={isBusy}
            onFileSelect={(file) => onUploadCover(file ?? null)}
            onRemove={
              form.coverPreviewUrl || form.draftCoverPath
                ? () =>
                    setForm((prev) => ({
                      ...prev,
                      draftCoverPath: null,
                      clearCover: true,
                      coverPreviewUrl: null,
                      coverIsApproved: false,
                    }))
                : undefined
            }
          />
        )}
      </FormField>

      <FormField
        id="class-program-cover-alt"
        label="Teks Alt Foto Sampul (Wajib untuk Publikasi)"
        error={coverAltError}
      >
        {(fieldProps) => (
          <Input
            {...fieldProps}
            value={form.coverAltText}
            onChange={(event) =>
              setForm((prev) => ({
                ...prev,
                coverAltText: event.target.value,
              }))
            }
            placeholder="Suasana kelas menghias kue di dapur Resep Oma Kueh"
          />
        )}
      </FormField>

      <div className="admin-classes-checkbox-group">
        <label className="admin-checkbox-label">
          <input
            type="checkbox"
            checked={form.coverIsApproved}
            onChange={(event) =>
              setForm((prev) => ({
                ...prev,
                coverIsApproved: event.target.checked,
              }))
            }
          />
          <span>
            Foto memiliki persetujuan publikasi peserta/wali (cover_is_approved)
          </span>
        </label>
        <label className="admin-checkbox-label">
          <input
            type="checkbox"
            checked={!form.needsOwnerReview}
            onChange={(event) =>
              setForm((prev) => ({
                ...prev,
                needsOwnerReview: !event.target.checked,
              }))
            }
          />
          <span>
            Review Owner selesai & siap rilis (needs_owner_review = false)
          </span>
        </label>
      </div>
    </div>
  );
}
