import { Package } from 'lucide-react';

import { EmptyState } from '@/components/common/feedback/empty-state';
import { Card } from '@/components/ui/card';
import { Pagination } from '@/components/ui/pagination';
import { ADMIN_CATALOG_COPY } from '@/constants/admin-catalog.constant';
import { ADMIN_PAGINATION_PAGE_SIZES } from '@/constants/pagination.constant';
import type {
  AdminProductItem,
  AdminProductListResponse,
} from '@/types/admin-catalog';

import { AdminProductCard } from './admin-product-card';

interface AdminProductListSectionProps {
  productPage: AdminProductListResponse;
  isFetching: boolean;
  onEdit: (product: AdminProductItem) => void;
  onArchive: (product: AdminProductItem) => void;
  onPageChange: (nextPage: number) => void;
  onPageSizeChange: (nextPageSize: number) => void;
}

/**
 * Renders the unified admin product directory panel with pagination footer.
 */
export function AdminProductListSection({
  productPage,
  isFetching,
  onEdit,
  onArchive,
  onPageChange,
  onPageSizeChange,
}: AdminProductListSectionProps) {
  return (
    <>
      {productPage.items.length === 0 ? (
        <EmptyState
          icon={<Package size={24} strokeWidth={1.65} aria-hidden="true" />}
          title={ADMIN_CATALOG_COPY.PRODUCTS.EMPTY}
          tone="cream"
        />
      ) : (
        <>
          <Card tone="surface" className="admin-prod-panel">
            <div className="admin-prod-list-head" aria-hidden="true">
              <span>Produk</span>
              <span>Tipe</span>
              <span>Status</span>
              <span>Varian &amp; Urutan</span>
              <span>Aksi</span>
            </div>

            <ul className="admin-prod-list">
              {productPage.items.map((product) => (
                <AdminProductCard
                  key={product.id}
                  product={product}
                  onEdit={onEdit}
                  onArchive={onArchive}
                />
              ))}
            </ul>
          </Card>

          <Pagination
            variant="plain"
            page={productPage.page}
            totalPages={productPage.totalPages}
            totalItems={productPage.total}
            pageSize={productPage.limit}
            pageSizeOptions={ADMIN_PAGINATION_PAGE_SIZES.PRODUCTS}
            itemLabel="produk"
            prevLabel={ADMIN_CATALOG_COPY.PRODUCTS.PAGINATION_PREV}
            nextLabel={ADMIN_CATALOG_COPY.PRODUCTS.PAGINATION_NEXT}
            isDisabled={isFetching}
            onPageChange={onPageChange}
            onPageSizeChange={onPageSizeChange}
          />
        </>
      )}
    </>
  );
}
