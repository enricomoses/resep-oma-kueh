import { CornerDownRight } from 'lucide-react';

import { AdminRowActions } from '@/app/admin/(dashboard)/_components/admin-row-actions';
import { ADMIN_CATALOG_COPY } from '@/constants/admin-catalog.constant';
import type { AdminCategoryItem } from '@/types/admin-catalog';
import { cn } from '@/utils';

interface AdminCategoryCardProps {
  category: AdminCategoryItem;
  isPublishing: boolean;
  onEdit: (category: AdminCategoryItem) => void;
  onQuickPublish: (category: AdminCategoryItem) => void;
  onRequestArchive: (category: AdminCategoryItem) => void;
  className?: string;
}

export function AdminCategoryCard({
  category,
  isPublishing,
  onEdit,
  onQuickPublish,
  onRequestArchive,
  className,
}: AdminCategoryCardProps) {
  const hasRefs = category.childCount > 0 || category.productRefCount > 0;

  return (
    <li className={cn('admin-cat-row', className)}>
      <div className="admin-cat-primary">
        <div className="admin-cat-name-line">
          <h3 className="admin-cat-name admin-wrap-text">{category.name}</h3>
          <code className="admin-cat-slug">{category.slug}</code>
        </div>

        {category.parentName ? (
          <p className="admin-cat-parent admin-wrap-text">
            <CornerDownRight size={13} aria-hidden="true" />
            <span>
              {ADMIN_CATALOG_COPY.CATEGORIES.PARENT_PREFIX}{' '}
              {category.parentName}
            </span>
          </p>
        ) : null}

        {category.description ? (
          <p className="admin-cat-desc admin-wrap-text">
            {category.description}
          </p>
        ) : null}
      </div>

      <div className="admin-cat-meta-inline">
        <p
          className={cn(
            'admin-cat-status',
            `admin-cat-status--${category.status}`,
          )}
        >
          <span className="admin-cat-status-dot" aria-hidden="true" />
          <span>
            {ADMIN_CATALOG_COPY.CATEGORIES.STATUS_LABELS[category.status]}
          </span>
        </p>

        <p className="admin-cat-sort">
          <span className="admin-cat-cell-label">Urutan:</span>#
          {category.sortOrder}
        </p>

        <p className="admin-cat-refs">
          <span className="admin-cat-cell-label">
            {ADMIN_CATALOG_COPY.CATEGORIES.REFS_PREFIX}
          </span>
          {hasRefs
            ? `${category.childCount} sub · ${category.productRefCount} produk`
            : ADMIN_CATALOG_COPY.CATEGORIES.REFS_NONE}
        </p>
      </div>

      <AdminRowActions
        className="admin-cat-actions"
        editLabel={ADMIN_CATALOG_COPY.CATEGORIES.EDIT_BTN}
        onEdit={() => onEdit(category)}
        showPublish={category.status === 'draft'}
        publishLabel={ADMIN_CATALOG_COPY.CATEGORIES.PUBLISH_BTN}
        isPublishing={isPublishing}
        onPublish={() => onQuickPublish(category)}
        showArchive={category.status !== 'archived'}
        archiveLabel={ADMIN_CATALOG_COPY.CATEGORIES.ARCHIVE_BTN}
        onArchive={() => onRequestArchive(category)}
      />
    </li>
  );
}
