import { Pagination } from '@/components/ui/pagination';
import { CATALOG_COPY, CATALOG_LIMITS } from '@/constants/catalog.constant';
import { CATALOG_PAGINATION_PAGE_SIZES } from '@/constants/pagination.constant';
import { cn } from '@/utils';

interface MenuPaginationProps {
  page: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (nextPage: number) => void;
  onPageSizeChange?: (nextPageSize: number) => void;
  className?: string;
}

export function MenuPagination({
  page,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
  onPageSizeChange,
  className,
}: MenuPaginationProps) {
  if (
    totalItems <= 0 ||
    (totalPages <= 1 &&
      totalItems <= CATALOG_LIMITS.DEFAULT_LIMIT &&
      pageSize === CATALOG_LIMITS.DEFAULT_LIMIT)
  ) {
    return null;
  }

  return (
    <Pagination
      variant="plain"
      page={page}
      totalPages={totalPages}
      totalItems={totalItems}
      pageSize={pageSize}
      pageSizeOptions={CATALOG_PAGINATION_PAGE_SIZES}
      itemLabel="produk"
      rowsPerPageLabel="Produk per halaman"
      prevLabel={CATALOG_COPY.PAGINATION_PREV}
      nextLabel={CATALOG_COPY.PAGINATION_NEXT}
      ariaLabel={CATALOG_COPY.PAGINATION_NAV_LABEL}
      onPageChange={onPageChange}
      onPageSizeChange={onPageSizeChange}
      className={cn('menu-pagination-bar', className)}
    />
  );
}
