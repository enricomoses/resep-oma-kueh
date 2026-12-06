'use client';

import { CheckCircle2, Save } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ADMIN_CATALOG_COPY } from '@/constants/admin-catalog.constant';
import { cn } from '@/utils';

interface AdminProductEditorSavebarProps {
  isSaving: boolean;
  onSaveAndPublish: () => void;
  className?: string;
}

export function AdminProductEditorSavebar({
  isSaving,
  onSaveAndPublish,
  className,
}: AdminProductEditorSavebarProps) {
  return (
    <Card className={cn('admin-editor-savebar', className)}>
      <div className="admin-inline-actions">
        <Button
          type="submit"
          variant="secondary"
          loading={isSaving}
          loadingLabel="Menyimpan..."
        >
          <Save size={16} aria-hidden="true" />
          <span>{ADMIN_CATALOG_COPY.PRODUCT_EDITOR.SAVE_DRAFT_BTN}</span>
        </Button>
        <Button
          type="button"
          variant="primary"
          loading={isSaving}
          loadingLabel="Menyimpan & mempublikasikan..."
          onClick={onSaveAndPublish}
        >
          <CheckCircle2 size={16} aria-hidden="true" />
          <span>{ADMIN_CATALOG_COPY.PRODUCT_EDITOR.SAVE_PUBLISH_BTN}</span>
        </Button>
      </div>
    </Card>
  );
}
