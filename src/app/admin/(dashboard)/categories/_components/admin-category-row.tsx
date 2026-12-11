import { AdminRowActions } from '@/app/admin/(dashboard)/_components/admin-row-actions';
import { ADMIN_CATALOG_COPY } from '@/constants/admin-catalog.constant';
import type { AdminCategoryItem } from '@/types/admin-catalog';
import { cn } from '@/utils';

interface AdminCategoryRowProps {
  category: AdminCategoryItem;
  isPublishing: boolean;
  onEdit: (category: AdminCategoryItem) => void;
  onQuickPublish: (category: AdminCategoryItem) => void;
  onRequestArchive: (category: AdminCategoryItem) => void;
  className?: string;
}

export function AdminCategoryRow({
  category,
  isPublishing,
  onEdit,
  onQuickPublish,
  onRequestArchive,
  className,
}: AdminCategoryRowProps) {
  const hasRefs = category.childCount > 0 || category.productRefCount > 0;

  return (
    <tr className={cn(className)}>
      <td className="admin-table-cell-order">#{category.sortOrder}</td>

      <td className="admin-table-cell-name">
        <span className="admin-table-name" title={category.name}>
          {category.name}
        </span>
      </td>

      <td className="admin-table-cell-nowrap">
        <span
          className={cn(
            'admin-table-status',
            `admin-table-status--${category.status}`,
          )}
        >
          <span className="admin-table-status-dot" aria-hidden="true" />
          <span>
            {ADMIN_CATALOG_COPY.CATEGORIES.STATUS_LABELS[category.status]}
          </span>
        </span>
      </td>

      <td className="admin-table-cell-nowrap admin-table-cell-muted">
        {hasRefs
          ? `${category.childCount} sub · ${category.productRefCount} produk`
          : ADMIN_CATALOG_COPY.CATEGORIES.REFS_NONE}
      </td>

      <td className="admin-table-cell-actions">
        <AdminRowActions
          iconOnly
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
      </td>
    </tr>
  );
}
