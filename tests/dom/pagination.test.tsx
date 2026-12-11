// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { Pagination } from '@/components/ui/pagination';

afterEach(cleanup);

describe('Pagination UI primitive', () => {
  it('renders entry range summary, numbered pages with ellipsis, and mobile jump controls', () => {
    const onPageChange = vi.fn();
    const onPageSizeChange = vi.fn();

    render(
      <Pagination
        page={1}
        totalPages={9}
        totalItems={125}
        pageSize={15}
        pageSizeOptions={[10, 15, 25, 50]}
        itemLabel="produk"
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
      />,
    );

    expect(
      screen.getByText(/Menampilkan 1–15 dari 125 produk/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/Halaman 1 dari 9/i)).toBeInTheDocument();

    const activePageBtn = screen.getByRole('button', { name: 'Halaman 1' });
    expect(activePageBtn).toHaveAttribute('aria-current', 'page');

    expect(screen.getByRole('button', { name: 'Sebelumnya' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Berikutnya' })).toBeEnabled();
    expect(
      screen.getByRole('button', { name: 'Halaman pertama' }),
    ).toBeDisabled();
    expect(
      screen.getByRole('button', { name: 'Halaman terakhir' }),
    ).toBeEnabled();

    // Clicking page 3 navigates directly to page 3
    fireEvent.click(screen.getByRole('button', { name: 'Halaman 3' }));
    expect(onPageChange).toHaveBeenCalledWith(3);

    // Clicking mobile last-page button navigates to page 9
    fireEvent.click(screen.getByRole('button', { name: 'Halaman terakhir' }));
    expect(onPageChange).toHaveBeenCalledWith(9);

    // Changing rows per page invokes onPageSizeChange with parsed number
    const pageSizeCombo = screen.getByRole('combobox', {
      name: /Baris per halaman/i,
    });
    fireEvent.click(pageSizeCombo);
    fireEvent.click(screen.getByRole('option', { name: '25' }));
    expect(onPageSizeChange).toHaveBeenCalledWith(25);
  });

  it('disables next and last buttons on the final page', () => {
    const onPageChange = vi.fn();

    render(
      <Pagination
        page={9}
        totalPages={9}
        totalItems={125}
        pageSize={15}
        itemLabel="log chat"
        onPageChange={onPageChange}
      />,
    );

    expect(
      screen.getByText(/Menampilkan 121–125 dari 125 log chat/i),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Berikutnya' })).toBeDisabled();
    expect(
      screen.getByRole('button', { name: 'Halaman berikutnya' }),
    ).toBeDisabled();
    expect(
      screen.getByRole('button', { name: 'Halaman terakhir' }),
    ).toBeDisabled();

    fireEvent.click(screen.getByRole('button', { name: 'Halaman pertama' }));
    expect(onPageChange).toHaveBeenCalledWith(1);
  });
});
