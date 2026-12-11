'use client';

import { Archive, Pencil, SlidersHorizontal } from 'lucide-react';

import { ActionLink } from '@/components/ui/action-link';
import { Button } from '@/components/ui/button';
import { ADMIN_CATALOG_COPY } from '@/constants/admin-catalog.constant';
import type { AdminProductItem } from '@/types/admin-catalog';
import { cn } from '@/utils';
import { buildAdminProductEditRoute } from '@/utils/admin-catalog';

interface AdminProductRowProps {
  product: AdminProductItem;
  onEdit: (product: AdminProductItem) => void;
  onArchive: (product: AdminProductItem) => void;
  className?: string;
}

export function AdminProductRow({
  product,
  onEdit,
  onArchive,
  className,
}: AdminProductRowProps) {
  return (
    <tr className={cn(className)}>
      <td className="admin-table-cell-order">#{product.sortOrder}</td>

      <td className="admin-table-cell-name">
        <span className="admin-table-name" title={product.name}>
          {product.name}
        </span>
      </td>

      <td className="admin-table-cell-nowrap admin-table-cell-strong">
        {ADMIN_CATALOG_COPY.PRODUCTS.TYPE_LABELS[product.productType]}
      </td>

      <td className="admin-table-cell-nowrap">
        <span
          className={cn(
            'admin-table-status',
            `admin-table-status--${product.status}`,
          )}
        >
          <span className="admin-table-status-dot" aria-hidden="true" />
          <span>
            {ADMIN_CATALOG_COPY.PRODUCTS.STATUS_LABELS[product.status]}
          </span>
        </span>
      </td>

      <td className="admin-table-cell-nowrap admin-table-cell-muted">
        <strong className="admin-table-num">
          {product.readiness.activeVariantCount}
        </strong>{' '}
        varian
      </td>

      <td className="admin-table-cell-actions">
        <div className="admin-table-actions">
          <ActionLink
            href={buildAdminProductEditRoute(product.id)}
            variant="secondary"
            size="sm"
            className="admin-table-icon-btn admin-table-icon-btn--primary"
            aria-label={ADMIN_CATALOG_COPY.PRODUCT_EDITOR.OPEN_EDITOR_BTN}
            title={ADMIN_CATALOG_COPY.PRODUCT_EDITOR.OPEN_EDITOR_BTN}
          >
            <SlidersHorizontal
              size={16}
              strokeWidth={1.85}
              aria-hidden="true"
            />
          </ActionLink>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="admin-table-icon-btn"
            aria-label={ADMIN_CATALOG_COPY.PRODUCTS.EDIT_BTN}
            title={ADMIN_CATALOG_COPY.PRODUCTS.EDIT_BTN}
            onClick={() => onEdit(product)}
          >
            <Pencil size={16} strokeWidth={1.85} aria-hidden="true" />
          </Button>
          {product.status !== 'archived' ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="admin-table-icon-btn admin-table-icon-btn--danger"
              aria-label={ADMIN_CATALOG_COPY.PRODUCTS.ARCHIVE_BTN}
              title={ADMIN_CATALOG_COPY.PRODUCTS.ARCHIVE_BTN}
              onClick={() => onArchive(product)}
            >
              <Archive size={16} strokeWidth={1.85} aria-hidden="true" />
            </Button>
          ) : null}
        </div>
      </td>
    </tr>
  );
}
