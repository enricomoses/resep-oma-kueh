'use client';

import { useState } from 'react';

import { ConfirmDialog } from '@/components/common/feedback/confirm-dialog';
import { StatusIndicator } from '@/components/common/status/status-indicator';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Feedback } from '@/components/ui/feedback';
import { ADMIN_CATALOG_COPY } from '@/constants/admin-catalog.constant';
import type {
  AdminCmsContentStatus,
  AdminCmsEntry,
  CmsDraftFormState,
} from '@/types/admin-cms';
import { cn } from '@/utils';
import { CMS_KEY_LABELS, supportsCmsSingleMedia } from '@/utils/admin-cms';

import { AdminCmsInstagramEditor } from './admin-cms-instagram-editor';
import { AdminCmsMediaFields } from './admin-cms-media-fields';
import { AdminCmsTextFields } from './admin-cms-text-fields';
import { AdminCmsValuesEditor } from './admin-cms-values-editor';

function formatUpdatedAt(iso: string): string {
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Jakarta',
  }).format(new Date(iso));
}

interface AdminCmsEntryEditorProps {
  activeEntry: AdminCmsEntry | null;
  form: CmsDraftFormState | null;
  isUploading: boolean;
  savingStatus: AdminCmsContentStatus | null;
  getError: (field: string) => string | undefined;
  onChangeForm: (next: CmsDraftFormState) => void;
  onMainImageUpload: (file: File | undefined) => void;
  onInstagramImageUpload: (index: number, file: File | undefined) => void;
  onSave: (targetStatus: AdminCmsContentStatus) => Promise<void>;
  className?: string;
}

/** Editor card composing key-specific CMS fieldsets, media uploaders, and save/publish controls. */
export function AdminCmsEntryEditor({
  activeEntry,
  form,
  isUploading,
  savingStatus,
  getError,
  onChangeForm,
  onMainImageUpload,
  onInstagramImageUpload,
  onSave,
  className,
}: AdminCmsEntryEditorProps) {
  const [confirmTarget, setConfirmTarget] =
    useState<AdminCmsContentStatus | null>(null);
  const supportsSingleMedia = supportsCmsSingleMedia(form?.key);
  const isBusy = savingStatus !== null;
  const entryLabel = form ? CMS_KEY_LABELS[form.key] : '';

  async function handleConfirmSave() {
    if (!confirmTarget) return;
    const target = confirmTarget;
    await onSave(target);
    setConfirmTarget(null);
  }

  return (
    <Card tone="surface" className={cn('admin-cms-editor-card', className)}>
      {!form || !activeEntry ? (
        <p className="admin-section-subtitle">Memuat skema konten CMS...</p>
      ) : (
        <div className="admin-cms-editor-stack">
          <div className="admin-cms-editor-head">
            <div>
              <h3 className="admin-cms-editor-title">{entryLabel}</h3>
              <p className="admin-cms-editor-meta">
                {activeEntry.updatedAt
                  ? `Diperbarui ${formatUpdatedAt(activeEntry.updatedAt)} WIB`
                  : 'Belum disimpan'}
              </p>
            </div>
            <StatusIndicator
              tone={activeEntry.status === 'published' ? 'success' : 'accent'}
              label={
                activeEntry.status === 'published' ? 'Terpublikasi' : 'Draf'
              }
            />
          </div>

          {activeEntry.releaseWarnings.length > 0 ? (
            <Feedback tone="info" title="Catatan Review Owner & Release Gate">
              <ul className="admin-cms-warnings-list">
                {activeEntry.releaseWarnings.map((warning) => (
                  <li key={warning}>{warning}</li>
                ))}
              </ul>
            </Feedback>
          ) : null}

          <AdminCmsTextFields
            form={form}
            getError={getError}
            onChangeForm={onChangeForm}
          />

          {supportsSingleMedia ? (
            <AdminCmsMediaFields
              form={form}
              isUploading={isUploading}
              getError={getError}
              onChangeForm={onChangeForm}
              onUploadFile={onMainImageUpload}
            />
          ) : null}

          {form.key === 'about.values' ? (
            <AdminCmsValuesEditor
              form={form}
              errorMessage={getError('items')}
              onChangeForm={onChangeForm}
            />
          ) : null}

          {form.key === 'community.instagram' ? (
            <AdminCmsInstagramEditor
              form={form}
              isUploading={isUploading}
              getError={getError}
              onChangeForm={onChangeForm}
              onUploadItemImage={onInstagramImageUpload}
            />
          ) : null}

          <div className="admin-cms-editor-footer">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              loading={savingStatus === 'draft'}
              disabled={isBusy && savingStatus !== 'draft'}
              loadingLabel="Menyimpan..."
              onClick={() => setConfirmTarget('draft')}
            >
              {ADMIN_CATALOG_COPY.CMS.SAVE_DRAFT}
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              loading={savingStatus === 'published'}
              disabled={isBusy && savingStatus !== 'published'}
              loadingLabel="Mempublikasikan..."
              onClick={() => setConfirmTarget('published')}
            >
              {ADMIN_CATALOG_COPY.CMS.PUBLISH}
            </Button>
          </div>

          <ConfirmDialog
            open={confirmTarget !== null}
            onOpenChange={(open) => {
              if (!open && !isBusy) {
                setConfirmTarget(null);
              }
            }}
            title={
              confirmTarget === 'published'
                ? 'Yakin ingin mempublikasikan konten ini?'
                : 'Yakin ingin menyimpan sebagai draf?'
            }
            description={
              confirmTarget === 'published'
                ? `Perubahan pada "${entryLabel}" akan langsung tampil di situs publik.`
                : `Perubahan pada "${entryLabel}" akan disimpan sebagai draf dan tidak langsung tayang ke publik.`
            }
            confirmLabel={
              confirmTarget === 'published' ? 'Ya, Publikasikan' : 'Ya, Simpan'
            }
            loadingLabel={
              confirmTarget === 'published'
                ? 'Mempublikasikan...'
                : 'Menyimpan...'
            }
            isLoading={isBusy}
            onConfirm={() => void handleConfirmSave()}
          />
        </div>
      )}
    </Card>
  );
}
