'use client';

import { Button } from '@/components/ui/button';
import { Feedback } from '@/components/ui/feedback';
import { ADMIN_CATALOG_COPY } from '@/constants/admin-catalog.constant';

interface AdminProductEditorErrorBannerProps {
  saveError: string | null;
  isConflictError: boolean;
  errorEntries: readonly { field: string; msg: string }[];
  onReloadLatest: () => void;
  className?: string;
}

export function AdminProductEditorErrorBanner({
  saveError,
  isConflictError,
  errorEntries,
  onReloadLatest,
  className,
}: AdminProductEditorErrorBannerProps) {
  if (!saveError) {
    return null;
  }

  return (
    <Feedback tone="error" title={saveError} announce className={className}>
      {isConflictError ? (
        <div className="admin-inline-actions">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={onReloadLatest}
          >
            {ADMIN_CATALOG_COPY.PRODUCT_EDITOR.CONCURRENCY_CONFLICT_ACTION}
          </Button>
        </div>
      ) : null}
      {errorEntries.length > 0 ? (
        <ul className="admin-readiness-list">
          {errorEntries.map((entry, idx) => (
            <li key={`${entry.field}-${idx}`}>
              <code>{entry.field}</code>: {entry.msg}
            </li>
          ))}
        </ul>
      ) : null}
    </Feedback>
  );
}
