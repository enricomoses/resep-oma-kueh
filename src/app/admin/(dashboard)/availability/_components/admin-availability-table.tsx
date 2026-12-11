'use client';

import { useEffect, useRef } from 'react';

import { Card } from '@/components/ui/card';
import { getAvailabilityOfferKey } from '@/hooks/use-admin-availability-manager';
import type {
  AdminAvailabilityOfferItem,
  UpsertBranchAvailabilityInput,
} from '@/types/admin-catalog';
import { cn } from '@/utils';

import { AdminAvailabilityRow } from './admin-availability-row';

interface AdminAvailabilityTableProps {
  items: readonly AdminAvailabilityOfferItem[];
  isOwner: boolean;
  selectedKeys: readonly string[];
  onToggleAllPage: () => void;
  onToggleSelectedKey: (key: string, checked: boolean) => void;
  onSaveRow: (
    offer: AdminAvailabilityOfferItem,
    payload: UpsertBranchAvailabilityInput,
  ) => Promise<void>;
  className?: string;
}

/** Compact scrollable data table for per-branch SKU availability, stock, and pricing. */
export function AdminAvailabilityTable({
  items,
  isOwner,
  selectedKeys,
  onToggleAllPage,
  onToggleSelectedKey,
  onSaveRow,
  className,
}: AdminAvailabilityTableProps) {
  const selectAllRef = useRef<HTMLInputElement>(null);
  const allSelected = items.length > 0 && selectedKeys.length === items.length;
  const someSelected =
    selectedKeys.length > 0 && selectedKeys.length < items.length;

  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = someSelected;
    }
  }, [someSelected]);

  return (
    <Card tone="surface" className={cn('admin-table-panel', className)}>
      <div
        className="admin-table-scroll"
        role="region"
        aria-label="Tabel ketersediaan dan harga cabang"
        tabIndex={0}
      >
        <table
          className={cn(
            'admin-table',
            isOwner ? 'admin-avail-table--owner' : 'admin-avail-table--staff',
          )}
        >
          <caption className="admin-sr-only">
            Daftar ketersediaan stok dan harga SKU per cabang
          </caption>
          <thead>
            <tr>
              <th scope="col" className="admin-avail-col-check">
                <input
                  ref={selectAllRef}
                  type="checkbox"
                  className="admin-avail-checkbox"
                  aria-label="Pilih semua SKU di halaman ini"
                  checked={allSelected}
                  onChange={onToggleAllPage}
                />
              </th>
              <th scope="col">Produk &amp; Varian</th>
              <th scope="col">Cabang</th>
              <th scope="col" className="admin-avail-col-listed">
                Tampil
              </th>
              <th scope="col">Status</th>
              <th scope="col">Stok</th>
              {isOwner ? (
                <>
                  <th scope="col">Harga Dasar (Rp)</th>
                  <th scope="col">Override (Rp)</th>
                </>
              ) : (
                <th scope="col">Harga</th>
              )}
              <th scope="col" className="admin-table-th-actions">
                Aksi
              </th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => {
              const key = getAvailabilityOfferKey(item);
              return (
                <AdminAvailabilityRow
                  key={`${key}:${item.offerUpdatedAt ?? 'none'}:${item.variantUpdatedAt}`}
                  offer={item}
                  isOwner={isOwner}
                  selected={selectedKeys.includes(key)}
                  onToggleSelected={(checked) =>
                    onToggleSelectedKey(key, checked)
                  }
                  onSaveRow={onSaveRow}
                />
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
