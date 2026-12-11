import { describe, expect, it } from 'vitest';

import { getPaginationRange, getPaginationTokens } from '@/utils/pagination';

describe('getPaginationTokens', () => {
  it('returns all pages without ellipsis when totalPages is compact (<= 5)', () => {
    expect(getPaginationTokens(1, 1)).toEqual([1]);
    expect(getPaginationTokens(1, 3)).toEqual([1, 2, 3]);
    expect(getPaginationTokens(3, 5)).toEqual([1, 2, 3, 4, 5]);
  });

  it('matches compact reference layout (1 2 3 ... 9) when near start of 9 pages', () => {
    expect(getPaginationTokens(1, 9)).toEqual([1, 2, 3, 'ellipsis-end', 9]);
    expect(getPaginationTokens(2, 9)).toEqual([1, 2, 3, 'ellipsis-end', 9]);
    expect(getPaginationTokens(3, 9)).toEqual([1, 2, 3, 4, 'ellipsis-end', 9]);
  });

  it('never replaces a single page gap with an ellipsis', () => {
    expect(getPaginationTokens(4, 9)).toEqual([
      1,
      2,
      3,
      4,
      5,
      'ellipsis-end',
      9,
    ]);
    expect(getPaginationTokens(6, 9)).toEqual([
      1,
      'ellipsis-start',
      5,
      6,
      7,
      8,
      9,
    ]);
  });

  it('shows both ellipses in the middle of a large page range', () => {
    expect(getPaginationTokens(5, 9)).toEqual([
      1,
      'ellipsis-start',
      4,
      5,
      6,
      'ellipsis-end',
      9,
    ]);
  });

  it('anchors the final 3 pages when near the end', () => {
    expect(getPaginationTokens(8, 9)).toEqual([1, 'ellipsis-start', 7, 8, 9]);
    expect(getPaginationTokens(9, 9)).toEqual([1, 'ellipsis-start', 7, 8, 9]);
  });

  it('clamps out-of-range page and totalPages safely', () => {
    expect(getPaginationTokens(0, 0)).toEqual([1]);
    expect(getPaginationTokens(99, 5)).toEqual([1, 2, 3, 4, 5]);
  });
});

describe('getPaginationRange', () => {
  it('computes 1-based start and end entry indices accurately', () => {
    expect(getPaginationRange(1, 15, 125)).toEqual({
      start: 1,
      end: 15,
      total: 125,
    });
    expect(getPaginationRange(2, 15, 125)).toEqual({
      start: 16,
      end: 30,
      total: 125,
    });
    expect(getPaginationRange(9, 15, 125)).toEqual({
      start: 121,
      end: 125,
      total: 125,
    });
  });

  it('returns zeroes when totalItems is 0', () => {
    expect(getPaginationRange(1, 15, 0)).toEqual({
      start: 0,
      end: 0,
      total: 0,
    });
  });
});
