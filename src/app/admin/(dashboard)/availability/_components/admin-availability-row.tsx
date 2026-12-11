'use client';

import { Save } from 'lucide-react';
import { useState } from 'react';

import { ConfirmDialog } from '@/components/common/feedback/confirm-dialog';
import { Button } from '@/components/ui/button';
import {
  DropdownSelect,
  type DropdownOption,
} from '@/components/ui/dropdown-select';
import { Feedback } from '@/components/ui/feedback';
import { Input } from '@/components/ui/input';
import {
  ADMIN_BRANCH_LIMITS,
  ADMIN_CATALOG_COPY,
} from '@/constants/admin-catalog.constant';
import { ApiClientError } from '@/lib/errors';
import { notifyError, notifySuccess } from '@/lib/toast';
import type {
  AdminAvailabilityOfferItem,
  AdminOfferAvailabilityStatus,
  UpsertBranchAvailabilityInput,
} from '@/types/admin-catalog';
import { cn, formatIdr } from '@/utils';
import { isZeroStockStatusValid } from '@/utils/admin-branches';
import { upsertBranchAvailabilitySchema } from '@/validations/admin-catalog.schema';

const AVAILABILITY_STATUS_OPTIONS: DropdownOption[] = [
  { value: 'available', label: 'Tersedia' },
  { value: 'sold_out', label: 'Habis (Sold Out)' },
  { value: 'unconfirmed', label: 'Belum Dikonfirmasi' },
];

interface AdminAvailabilityRowProps {
  offer: AdminAvailabilityOfferItem;
  isOwner: boolean;
  selected: boolean;
  onToggleSelected: (checked: boolean) => void;
  onSaveRow: (
    offer: AdminAvailabilityOfferItem,
    payload: UpsertBranchAvailabilityInput,
  ) => Promise<void>;
  className?: string;
}

/** Editable table row for managing branch listing, availability, stock, and price per SKU offer. */
export function AdminAvailabilityRow({
  offer,
  isOwner,
  selected,
  onToggleSelected,
  onSaveRow,
  className,
}: AdminAvailabilityRowProps) {
  const [isListed, setIsListed] = useState(offer.isListed);
  const [availabilityStatus, setAvailabilityStatus] =
    useState<AdminOfferAvailabilityStatus>(offer.availabilityStatus);
  const [stockText, setStockText] = useState(
    offer.stockQuantity === null ? '' : String(offer.stockQuantity),
  );
  const [basePriceText, setBasePriceText] = useState(
    String(offer.basePriceIdr),
  );
  const [overrideText, setOverrideText] = useState(
    offer.priceOverrideIdr === null ? '' : String(offer.priceOverrideIdr),
  );
  const [saving, setSaving] = useState(false);
  const [rowError, setRowError] = useState<string | null>(null);
  const [pendingPayload, setPendingPayload] =
    useState<UpsertBranchAvailabilityInput | null>(null);

  const rowLabel = `${offer.productName} ${offer.variantLabel} (${offer.branchName})`;

  const parsedStock =
    stockText.trim() === '' ? null : Number.parseInt(stockText.trim(), 10);

  const isDirty =
    isListed !== offer.isListed ||
    availabilityStatus !== offer.availabilityStatus ||
    (stockText.trim() === '' ? null : parsedStock) !== offer.stockQuantity ||
    (isOwner &&
      (basePriceText.trim() !== String(offer.basePriceIdr) ||
        (overrideText.trim() === ''
          ? null
          : Number.parseInt(overrideText.trim(), 10)) !==
          offer.priceOverrideIdr));

  async function handleSave() {
    setRowError(null);

    if (
      stockText.trim() !== '' &&
      (Number.isNaN(parsedStock) || parsedStock! < 0)
    ) {
      const msg = 'Stok harus bilangan bulat non-negatif atau dikosongkan.';
      setRowError(msg);
      notifyError(msg, {
        toastId: `avail-err-${offer.branchId}-${offer.variantId}`,
      });
      return;
    }

    const stockQuantity = stockText.trim() === '' ? null : parsedStock;
    if (!isZeroStockStatusValid(stockQuantity, availabilityStatus)) {
      const msg =
        ADMIN_CATALOG_COPY.AVAILABILITY.ERRORS.ZERO_STOCK_CONTRADICTION;
      setRowError(msg);
      notifyError(msg, {
        toastId: `avail-err-${offer.branchId}-${offer.variantId}`,
      });
      return;
    }

    const basePayload: UpsertBranchAvailabilityInput = {
      expectedOfferUpdatedAt: offer.offerUpdatedAt,
      isListed,
      availabilityStatus,
      stockQuantity,
    };

    if (isOwner) {
      const parsedBase = Number.parseInt(basePriceText.trim(), 10);
      const parsedOverride =
        overrideText.trim() === ''
          ? null
          : Number.parseInt(overrideText.trim(), 10);

      if (Number.isNaN(parsedBase) || parsedBase < 0) {
        setRowError('Harga dasar harus bilangan bulat valid dalam Rupiah.');
        return;
      }
      if (
        overrideText.trim() !== '' &&
        (parsedOverride === null ||
          Number.isNaN(parsedOverride) ||
          parsedOverride < 0)
      ) {
        setRowError('Override harga harus bilangan bulat valid atau kosong.');
        return;
      }

      if (parsedBase !== offer.basePriceIdr) {
        basePayload.expectedVariantUpdatedAt = offer.variantUpdatedAt;
        basePayload.basePriceIdr = parsedBase;
      }
      basePayload.priceOverrideIdr = parsedOverride;
    }

    const parsed = upsertBranchAvailabilitySchema.safeParse(basePayload);
    if (!parsed.success) {
      setRowError(
        parsed.error.issues[0]?.message ?? 'Data penawaran cabang tidak valid.',
      );
      return;
    }

    setPendingPayload(parsed.data);
  }

  async function handleConfirmSave() {
    if (!pendingPayload) return;
    const payload = pendingPayload;
    setSaving(true);
    try {
      await onSaveRow(offer, payload);
      setPendingPayload(null);
      notifySuccess(
        `Ketersediaan ${offer.productName} (${offer.variantLabel}) berhasil disimpan.`,
        { toastId: `avail-ok-${offer.branchId}-${offer.variantId}` },
      );
    } catch (error) {
      const message =
        error instanceof ApiClientError
          ? error.message
          : 'Gagal menyimpan pembaruan SKU cabang.';
      setRowError(message);
      setPendingPayload(null);
      notifyError(message, {
        toastId: `avail-err-${offer.branchId}-${offer.variantId}`,
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <tr className={cn(selected && 'admin-avail-row--selected', className)}>
        <td className="admin-avail-cell-check">
          <input
            type="checkbox"
            className="admin-avail-checkbox"
            aria-label={`Pilih ${rowLabel}`}
            checked={selected}
            onChange={(event) => onToggleSelected(event.target.checked)}
          />
        </td>

        <td className="admin-table-cell-name">
          <span
            className="admin-table-name"
            title={`${offer.productName} — ${offer.variantLabel} (${offer.sku})`}
          >
            {offer.productName} — {offer.variantLabel}
          </span>
        </td>

        <td className="admin-table-cell-nowrap admin-table-cell-muted">
          {offer.branchName}
        </td>

        <td className="admin-avail-cell-listed">
          <input
            type="checkbox"
            className="admin-avail-checkbox"
            aria-label={`Tampil di Cabang — ${rowLabel}`}
            title={isListed ? 'Tampil di Cabang' : 'Disembunyikan di Cabang'}
            checked={isListed}
            onChange={(event) => setIsListed(event.target.checked)}
          />
        </td>

        <td className="admin-table-cell-nowrap">
          <DropdownSelect
            variant="field"
            sizeVariant="compact"
            portal
            className="admin-avail-dropdown"
            aria-label={`Status Ketersediaan — ${rowLabel}`}
            options={AVAILABILITY_STATUS_OPTIONS}
            value={availabilityStatus}
            leadingIcon={
              <span
                className={cn(
                  'admin-avail-status-dot',
                  `admin-avail-status-dot--${availabilityStatus}`,
                )}
              />
            }
            onChange={(nextValue) =>
              setAvailabilityStatus(nextValue as AdminOfferAvailabilityStatus)
            }
          />
        </td>

        <td className="admin-table-cell-nowrap">
          <Input
            sizeVariant="compact"
            type="number"
            min={0}
            max={ADMIN_BRANCH_LIMITS.MAX_STOCK_QUANTITY}
            placeholder="—"
            className="admin-avail-input admin-avail-input--stock"
            aria-label={`Stok (Opsional) — ${rowLabel}`}
            value={stockText}
            onChange={(event) => {
              const nextVal = event.target.value;
              setStockText(nextVal);
              if (nextVal.trim() === '0') {
                setAvailabilityStatus('sold_out');
              }
            }}
          />
        </td>

        {isOwner ? (
          <>
            <td className="admin-table-cell-nowrap">
              <Input
                sizeVariant="compact"
                type="number"
                min={0}
                max={ADMIN_BRANCH_LIMITS.MAX_PRICE_IDR}
                className="admin-avail-input admin-avail-input--price"
                aria-label={`Harga Dasar (Rp) — ${rowLabel}`}
                value={basePriceText}
                onChange={(event) => setBasePriceText(event.target.value)}
              />
            </td>
            <td className="admin-table-cell-nowrap">
              <Input
                sizeVariant="compact"
                type="number"
                min={0}
                max={ADMIN_BRANCH_LIMITS.MAX_PRICE_IDR}
                placeholder="Default"
                className="admin-avail-input admin-avail-input--price"
                aria-label={`Override Cabang (Rp) — ${rowLabel}`}
                value={overrideText}
                onChange={(event) => setOverrideText(event.target.value)}
              />
            </td>
          </>
        ) : (
          <td className="admin-table-cell-nowrap">
            <span className="admin-table-num">
              {formatIdr(offer.effectivePriceIdr)}
            </span>
          </td>
        )}

        <td className="admin-table-cell-actions">
          <div className="admin-table-actions">
            <Button
              type="button"
              variant={isDirty ? 'primary' : 'ghost'}
              size="sm"
              className={cn(
                'admin-table-icon-btn',
                isDirty && 'admin-avail-save-btn--dirty',
              )}
              disabled={!isDirty || saving}
              loading={saving}
              loadingLabel=""
              aria-label="Simpan"
              title={isDirty ? 'Simpan' : 'Belum ada perubahan'}
              onClick={() => void handleSave()}
            >
              <Save size={16} strokeWidth={1.85} aria-hidden="true" />
            </Button>
          </div>
          <ConfirmDialog
            open={pendingPayload !== null}
            onOpenChange={(open) => {
              if (!open && !saving) {
                setPendingPayload(null);
              }
            }}
            title="Simpan perubahan ketersediaan?"
            description={`Pembaruan untuk ${rowLabel} akan langsung diterapkan.`}
            confirmLabel="Ya, Simpan"
            loadingLabel="Menyimpan..."
            isLoading={saving}
            onConfirm={() => void handleConfirmSave()}
          />
        </td>
      </tr>

      {rowError ? (
        <tr className="admin-avail-error-row">
          <td colSpan={isOwner ? 9 : 8}>
            <Feedback tone="error" title={rowError} announce />
          </td>
        </tr>
      ) : null}
    </>
  );
}
