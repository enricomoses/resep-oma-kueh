'use client';

import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  MoreHorizontal,
} from 'lucide-react';
import { useId, useMemo } from 'react';

import {
  DropdownSelect,
  type DropdownOption,
} from '@/components/ui/dropdown-select';
import { PAGINATION_COPY } from '@/constants/pagination.constant';
import '@/styles/components/pagination.css';
import { cn } from '@/utils';
import { getPaginationRange, getPaginationTokens } from '@/utils/pagination';

export interface PaginationProps {
  page: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (nextPage: number) => void;
  pageSizeOptions?: readonly number[];
  onPageSizeChange?: (nextPageSize: number) => void;
  itemLabel?: string;
  rowsPerPageLabel?: string;
  prevLabel?: string;
  nextLabel?: string;
  ariaLabel?: string;
  variant?: 'panel' | 'card' | 'plain';
  isDisabled?: boolean;
  className?: string;
}

/**
 * Unified responsive pagination control.
 * - Wide containers (>= 44rem): entry summary + rows-per-page selector on the left;
 *   `< Prev`, numbered pages with ellipsis, and `Next >` on the right.
 * - Narrow containers (< 44rem): entry summary + rows-per-page selector on top;
 *   `[<<] [<]  Halaman X dari Y  [>] [>>]` on the bottom.
 */
export function Pagination({
  page,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
  pageSizeOptions,
  onPageSizeChange,
  itemLabel = PAGINATION_COPY.DEFAULT_ITEM_LABEL,
  rowsPerPageLabel = PAGINATION_COPY.ROWS_PER_PAGE,
  prevLabel = PAGINATION_COPY.PREV,
  nextLabel = PAGINATION_COPY.NEXT,
  ariaLabel = PAGINATION_COPY.NAV_LABEL,
  variant = 'plain',
  isDisabled = false,
  className,
}: PaginationProps) {
  const pageSizeLabelId = useId();
  const safeTotalPages = Math.max(1, Math.floor(totalPages));
  const safePage = Math.min(Math.max(1, Math.floor(page)), safeTotalPages);
  const safePageSize = Math.max(1, Math.floor(pageSize));
  const range = getPaginationRange(safePage, safePageSize, totalItems);
  const tokens = useMemo(
    () => getPaginationTokens(safePage, safeTotalPages),
    [safePage, safeTotalPages],
  );

  const dropdownOptions = useMemo<DropdownOption[]>(() => {
    if (!pageSizeOptions || pageSizeOptions.length === 0) return [];
    const uniqueSorted = Array.from(
      new Set([...pageSizeOptions, safePageSize]),
    ).sort((a, b) => a - b);
    return uniqueSorted.map((size) => ({
      value: String(size),
      label: String(size),
    }));
  }, [pageSizeOptions, safePageSize]);

  const isFirstPage = safePage <= 1;
  const isLastPage = safePage >= safeTotalPages;
  const showPageSizeControl =
    Boolean(onPageSizeChange) && dropdownOptions.length > 0;

  return (
    <nav
      aria-label={ariaLabel}
      className={cn('ui-pagination', `ui-pagination--${variant}`, className)}
    >
      <div className="ui-pagination-inner">
        <div className="ui-pagination-meta">
          <p className="ui-pagination-summary" aria-live="polite">
            {range.total > 0
              ? `Menampilkan ${range.start}–${range.end} dari ${range.total} ${itemLabel}`
              : `Menampilkan 0 ${itemLabel}`}
          </p>

          {showPageSizeControl ? (
            <div className="ui-pagination-size">
              <span id={pageSizeLabelId} className="ui-pagination-size-label">
                {rowsPerPageLabel}
              </span>
              <DropdownSelect
                variant="field"
                sizeVariant="compact"
                menuPlacement="top"
                className="ui-pagination-size-select"
                options={dropdownOptions}
                value={String(safePageSize)}
                disabled={isDisabled}
                aria-labelledby={pageSizeLabelId}
                onChange={(nextValue) => {
                  const parsed = Number(nextValue);
                  if (
                    Number.isInteger(parsed) &&
                    parsed > 0 &&
                    parsed !== safePageSize
                  ) {
                    onPageSizeChange?.(parsed);
                  }
                }}
              />
            </div>
          ) : null}
        </div>

        {/* Desktop Controls */}
        <div className="ui-pagination-desktop">
          <button
            type="button"
            className="ui-pagination-nav-btn"
            disabled={isFirstPage || isDisabled}
            onClick={() => onPageChange(Math.max(1, safePage - 1))}
          >
            <ChevronLeft size={16} aria-hidden="true" />
            <span>{prevLabel}</span>
          </button>

          <ol className="ui-pagination-pages">
            {tokens.map((token) => {
              if (typeof token !== 'number') {
                return (
                  <li
                    key={token}
                    className="ui-pagination-ellipsis"
                    aria-hidden="true"
                  >
                    <MoreHorizontal size={15} />
                  </li>
                );
              }

              const isCurrent = token === safePage;
              return (
                <li key={token}>
                  <button
                    type="button"
                    className={cn(
                      'ui-pagination-page-btn',
                      isCurrent && 'is-active',
                    )}
                    aria-label={PAGINATION_COPY.PAGE_ARIA(token)}
                    aria-current={isCurrent ? 'page' : undefined}
                    disabled={isDisabled}
                    onClick={() => {
                      if (!isCurrent) onPageChange(token);
                    }}
                  >
                    {token}
                  </button>
                </li>
              );
            })}
          </ol>

          <button
            type="button"
            className="ui-pagination-nav-btn"
            disabled={isLastPage || isDisabled}
            onClick={() => onPageChange(Math.min(safeTotalPages, safePage + 1))}
          >
            <span>{nextLabel}</span>
            <ChevronRight size={16} aria-hidden="true" />
          </button>
        </div>

        {/* Mobile Controls */}
        <div className="ui-pagination-mobile">
          <div className="ui-pagination-mobile-group">
            <button
              type="button"
              className="ui-pagination-icon-btn"
              aria-label={PAGINATION_COPY.FIRST_ARIA}
              disabled={isFirstPage || isDisabled}
              onClick={() => onPageChange(1)}
            >
              <ChevronsLeft size={16} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="ui-pagination-icon-btn"
              aria-label={PAGINATION_COPY.PREV_ARIA}
              disabled={isFirstPage || isDisabled}
              onClick={() => onPageChange(Math.max(1, safePage - 1))}
            >
              <ChevronLeft size={16} aria-hidden="true" />
            </button>
          </div>

          <p className="ui-pagination-mobile-status" aria-live="polite">
            {`Halaman ${safePage} dari ${safeTotalPages}`}
          </p>

          <div className="ui-pagination-mobile-group">
            <button
              type="button"
              className="ui-pagination-icon-btn"
              aria-label={PAGINATION_COPY.NEXT_ARIA}
              disabled={isLastPage || isDisabled}
              onClick={() =>
                onPageChange(Math.min(safeTotalPages, safePage + 1))
              }
            >
              <ChevronRight size={16} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="ui-pagination-icon-btn"
              aria-label={PAGINATION_COPY.LAST_ARIA}
              disabled={isLastPage || isDisabled}
              onClick={() => onPageChange(safeTotalPages)}
            >
              <ChevronsRight size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
