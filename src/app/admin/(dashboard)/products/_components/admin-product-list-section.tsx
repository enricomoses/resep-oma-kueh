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

import { AdminProductRow } from './admin-product-row';

interface AdminProductListSectionProps {
  productPage: AdminProductListResponse;
  isFetching: boolean;
  onEdit: (product: AdminProductItem) => void;
  onArchive: (product: AdminProductItem) => void;
  onPageChange: (nextPage: number) => void;
  onPageSizeChange: (nextPageSize: number) => void;
}

/**
 * Renders the unified admin product directory table with pagination footer.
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
          <Card tone="surface" className="admin-table-panel">
            <div
              className="admin-table-scroll"
              role="region"
              aria-label="Tabel daftar produk"
              tabIndex={0}
            >
              <table className="admin-table admin-prod-table">
                <caption className="admin-sr-only">
                  Daftar produk katalog
                </caption>
                <thead>
                  <tr>
                    <th scope="col" className="admin-table-col-order">
                      Urutan
                    </th>
                    <th scope="col">Produk</th>
                    <th scope="col">Tipe</th>
                    <th scope="col">Status</th>
                    <th scope="col">Varian</th>
                    <th scope="col" className="admin-table-th-actions">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {productPage.items.map((product) => (
                    <AdminProductRow
                      key={product.id}
                      product={product}
                      onEdit={onEdit}
                      onArchive={onArchive}
                    />
                  ))}
                </tbody>
              </table>
            </div>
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
