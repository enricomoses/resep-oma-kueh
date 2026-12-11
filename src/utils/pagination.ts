export type PaginationToken = number | 'ellipsis-start' | 'ellipsis-end';

export interface PaginationRange {
  start: number;
  end: number;
  total: number;
}

/**
 * Computes the compact, industry-standard sequence of page numbers and ellipsis
 * tokens for a pagination bar.
 *
 * Rules:
 * - Always shows page `1` and `totalPages`.
 * - Never replaces a single page gap with an ellipsis (e.g., `1 2 3 ... 9`, not `1 ... 3 ... 9`).
 * - When near the start (`page <= 2` and `totalPages > 5`), shows `1 2 3 ... N`.
 * - When near the end (`page >= totalPages - 1` and `totalPages > 5`), shows `1 ... N-2 N-1 N`.
 */
export function getPaginationTokens(
  currentPage: number,
  totalPages: number,
  siblingCount = 1,
): PaginationToken[] {
  const safeTotal = Math.max(1, Math.floor(totalPages));
  const safeCurrent = Math.min(Math.max(1, Math.floor(currentPage)), safeTotal);
  const siblings = Math.max(0, Math.floor(siblingCount));

  // Show all pages when compact enough that ellipsis adds no space savings.
  const maxDirectPages = siblings * 2 + 3;
  if (safeTotal <= maxDirectPages) {
    return Array.from({ length: safeTotal }, (_, index) => index + 1);
  }

  let leftSibling = Math.max(safeCurrent - siblings, 1);
  let rightSibling = Math.min(safeCurrent + siblings, safeTotal);

  // Keep a stable 3-page anchor when near the beginning or end (e.g., 1 2 3 ... 9).
  if (safeCurrent <= siblings + 1) {
    leftSibling = 1;
    rightSibling = Math.min(safeTotal, siblings * 2 + 1);
  } else if (safeCurrent >= safeTotal - siblings) {
    leftSibling = Math.max(1, safeTotal - siblings * 2);
    rightSibling = safeTotal;
  }

  const showLeftEllipsis = leftSibling > 3;
  const showRightEllipsis = rightSibling < safeTotal - 2;

  const tokens: PaginationToken[] = [];

  if (showLeftEllipsis) {
    tokens.push(1, 'ellipsis-start');
  } else {
    for (let p = 1; p < leftSibling; p += 1) {
      tokens.push(p);
    }
  }

  for (let p = leftSibling; p <= rightSibling; p += 1) {
    tokens.push(p);
  }

  if (showRightEllipsis) {
    tokens.push('ellipsis-end', safeTotal);
  } else {
    for (let p = rightSibling + 1; p <= safeTotal; p += 1) {
      tokens.push(p);
    }
  }

  return tokens;
}

/**
 * Computes the 1-based entry range currently displayed on a page.
 */
export function getPaginationRange(
  page: number,
  pageSize: number,
  totalItems: number,
): PaginationRange {
  const safeTotal = Math.max(0, Math.floor(totalItems));
  if (safeTotal === 0) {
    return { start: 0, end: 0, total: 0 };
  }

  const safePage = Math.max(1, Math.floor(page));
  const safePageSize = Math.max(1, Math.floor(pageSize));
  const start = Math.min((safePage - 1) * safePageSize + 1, safeTotal);
  const end = Math.min(safePage * safePageSize, safeTotal);

  return { start, end, total: safeTotal };
}
