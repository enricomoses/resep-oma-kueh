export const PAGINATION_COPY = {
  NAV_LABEL: 'Navigasi halaman',
  PREV: 'Sebelumnya',
  NEXT: 'Berikutnya',
  FIRST_ARIA: 'Halaman pertama',
  PREV_ARIA: 'Halaman sebelumnya',
  NEXT_ARIA: 'Halaman berikutnya',
  LAST_ARIA: 'Halaman terakhir',
  PAGE_ARIA: (page: number) => `Halaman ${page}`,
  ROWS_PER_PAGE: 'Baris per halaman',
  ROWS_PER_PAGE_ARIA: 'Pilih jumlah baris per halaman',
  DEFAULT_ITEM_LABEL: 'item',
} as const;

export const ADMIN_PAGINATION_PAGE_SIZES = {
  PRODUCTS: [10, 15, 25, 50] as const,
  AVAILABILITY: [12, 24, 50, 100] as const,
  CHATS: [10, 15, 25, 50] as const,
} as const;

export const CATALOG_PAGINATION_PAGE_SIZES = [12, 18, 24] as const;
