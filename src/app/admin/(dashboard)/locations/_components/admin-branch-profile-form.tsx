'use client';

import { type FormEvent, useState } from 'react';

import { ConfirmDialog } from '@/components/common/feedback/confirm-dialog';
import { StatusIndicator } from '@/components/common/status/status-indicator';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Feedback } from '@/components/ui/feedback';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ADMIN_CATALOG_COPY } from '@/constants/admin-catalog.constant';
import type {
  AdminBranchItem,
  UpdateAdminBranchInput,
} from '@/types/admin-catalog';
import { cn } from '@/utils';
import {
  isAllowedMapsUrl,
  normalizeWhatsappDigits,
} from '@/utils/admin-branches';
import { updateAdminBranchSchema } from '@/validations/admin-catalog.schema';

import { AdminBranchFulfillmentBox } from './admin-branch-fulfillment-box';
import { AdminBranchWhatsappField } from './admin-branch-whatsapp-field';

interface AdminBranchProfileFormProps {
  branch: AdminBranchItem;
  isPending: boolean;
  serverError: string | null;
  serverFieldErrors: Record<string, string[]>;
  onSave: (payload: UpdateAdminBranchInput) => Promise<void>;
  className?: string;
}

/** Form card for editing branch profile, contact routing, and fulfillment settings. */
export function AdminBranchProfileForm({
  branch,
  isPending,
  serverError,
  serverFieldErrors,
  onSave,
  className,
}: AdminBranchProfileFormProps) {
  const [name, setName] = useState(branch.name);
  const [city, setCity] = useState(branch.city);
  const [address, setAddress] = useState(branch.address ?? '');
  const [mapsUrl, setMapsUrl] = useState(branch.mapsUrl ?? '');
  const [whatsappNumber, setWhatsappNumber] = useState(branch.whatsappNumber);
  const [description, setDescription] = useState(branch.description ?? '');
  const [sortOrder, setSortOrder] = useState(String(branch.sortOrder));
  const [allowPickup, setAllowPickup] = useState(branch.allowPickup);
  const [allowDelivery, setAllowDelivery] = useState(branch.allowDelivery);
  const [confirmWhatsappChange, setConfirmWhatsappChange] = useState(false);
  const [fulfillmentReviewed, setFulfillmentReviewed] = useState(
    branch.allowPickup || branch.allowDelivery,
  );
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pendingPayload, setPendingPayload] =
    useState<UpdateAdminBranchInput | null>(null);

  const normalizedWa = normalizeWhatsappDigits(whatsappNumber);
  const whatsappChanged =
    normalizedWa !== null && normalizedWa !== branch.whatsappNumber;
  const enablesFulfillment =
    (!branch.allowPickup && allowPickup) ||
    (!branch.allowDelivery && allowDelivery);

  const mergedFieldErrors = {
    ...serverFieldErrors,
    ...fieldErrors,
  };

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setFieldErrors({});

    if (whatsappChanged && !confirmWhatsappChange) {
      const msg =
        ADMIN_CATALOG_COPY.LOCATIONS.ERRORS.WHATSAPP_REVERIFY_REQUIRED;
      setFormError(msg);
      setFieldErrors({ confirmWhatsappChange: [msg] });
      return;
    }

    if (enablesFulfillment && !fulfillmentReviewed) {
      const msg =
        ADMIN_CATALOG_COPY.LOCATIONS.ERRORS.FULFILLMENT_REVIEW_REQUIRED;
      setFormError(msg);
      setFieldErrors({ fulfillmentReviewedForProduction: [msg] });
      return;
    }

    const trimmedMaps = mapsUrl.trim();
    if (trimmedMaps && !isAllowedMapsUrl(trimmedMaps)) {
      const msg = ADMIN_CATALOG_COPY.LOCATIONS.ERRORS.INVALID_MAPS_URL;
      setFormError(msg);
      setFieldErrors({ mapsUrl: [msg] });
      return;
    }

    const parsed = updateAdminBranchSchema.safeParse({
      expectedUpdatedAt: branch.updatedAt,
      name: name.trim(),
      city: city.trim(),
      address: address.trim() ? address.trim() : null,
      mapsUrl: trimmedMaps ? trimmedMaps : null,
      whatsappNumber: whatsappNumber.trim(),
      description: description.trim() ? description.trim() : null,
      allowPickup,
      allowDelivery,
      sortOrder: Number(sortOrder),
      confirmWhatsappChange,
      fulfillmentReviewedForProduction: fulfillmentReviewed,
    });
    if (!parsed.success) {
      const nextErrors: Record<string, string[]> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'root');
        nextErrors[key] = [...(nextErrors[key] ?? []), issue.message];
      }
      setFieldErrors(nextErrors);
      setFormError(
        parsed.error.issues[0]?.message ?? 'Periksa kembali data cabang.',
      );
      return;
    }

    setPendingPayload(parsed.data);
  }

  async function handleConfirmSave() {
    if (!pendingPayload) return;
    const payload = pendingPayload;
    await onSave(payload);
    setPendingPayload(null);
  }

  return (
    <Card tone="surface" className={cn('admin-loc-profile-card', className)}>
      <header className="admin-loc-card-header">
        <div className="admin-loc-card-heading">
          <h3 className="admin-loc-card-title">Profil Cabang {branch.name}</h3>
          <code className="admin-loc-code">{branch.code}</code>
        </div>
        <StatusIndicator
          tone={branch.readiness.hasConfirmedAddress ? 'success' : 'accent'}
          label={
            branch.readiness.hasConfirmedAddress
              ? 'Alamat Terkonfirmasi'
              : 'Alamat Belum Ditetapkan'
          }
        />
      </header>

      {formError || serverError ? (
        <div className="admin-loc-card-alerts">
          {formError ? (
            <Feedback tone="error" title={formError} announce />
          ) : null}
          {serverError ? (
            <Feedback tone="error" title={serverError} announce />
          ) : null}
        </div>
      ) : null}

      <form
        onSubmit={(event) => void handleSubmit(event)}
        className="admin-loc-profile-form"
      >
        <div className="admin-loc-form-row">
          <h4 className="admin-loc-row-label">Informasi Cabang</h4>
          <div className="admin-loc-row-fields">
            <div className="admin-loc-identity-grid">
              <FormField
                id={`branch-name-${branch.id}`}
                label="Nama Cabang"
                required
                error={mergedFieldErrors.name?.[0]}
              >
                {(fieldProps) => (
                  <Input
                    {...fieldProps}
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                  />
                )}
              </FormField>

              <FormField
                id={`branch-city-${branch.id}`}
                label="Kota"
                required
                error={mergedFieldErrors.city?.[0]}
              >
                {(fieldProps) => (
                  <Input
                    {...fieldProps}
                    value={city}
                    onChange={(event) => setCity(event.target.value)}
                  />
                )}
              </FormField>

              <FormField
                id={`branch-sort-${branch.id}`}
                label="Urutan"
                error={mergedFieldErrors.sortOrder?.[0]}
              >
                {(fieldProps) => (
                  <Input
                    {...fieldProps}
                    type="number"
                    min={0}
                    max={10000}
                    className="admin-loc-sort-input"
                    value={sortOrder}
                    onChange={(event) => setSortOrder(event.target.value)}
                  />
                )}
              </FormField>
            </div>

            <FormField
              id={`branch-address-${branch.id}`}
              label="Alamat Cabang"
              error={mergedFieldErrors.address?.[0]}
            >
              {(fieldProps) => (
                <Textarea
                  {...fieldProps}
                  rows={2}
                  placeholder={
                    branch.code === 'bintaro'
                      ? 'Belum ditetapkan'
                      : 'Masukkan alamat lengkap cabang'
                  }
                  value={address}
                  onChange={(event) => setAddress(event.target.value)}
                />
              )}
            </FormField>

            <FormField
              id={`branch-desc-${branch.id}`}
              label="Deskripsi Cabang"
              error={mergedFieldErrors.description?.[0]}
            >
              {(fieldProps) => (
                <Textarea
                  {...fieldProps}
                  rows={2}
                  placeholder="Deskripsi singkat cabang (opsional)"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                />
              )}
            </FormField>
          </div>
        </div>

        <div className="admin-loc-form-row">
          <h4 className="admin-loc-row-label">Kontak &amp; Peta</h4>
          <div className="admin-loc-row-fields">
            <div className="admin-loc-contact-grid">
              <AdminBranchWhatsappField
                branchId={branch.id}
                whatsappNumber={whatsappNumber}
                whatsappChanged={whatsappChanged}
                confirmWhatsappChange={confirmWhatsappChange}
                whatsappError={mergedFieldErrors.whatsappNumber?.[0]}
                confirmError={mergedFieldErrors.confirmWhatsappChange?.[0]}
                onWhatsappChange={(value) => {
                  setWhatsappNumber(value);
                  setConfirmWhatsappChange(false);
                }}
                onConfirmChange={setConfirmWhatsappChange}
              />

              <FormField
                id={`branch-maps-${branch.id}`}
                label="Tautan Google Maps"
                error={mergedFieldErrors.mapsUrl?.[0]}
              >
                {(fieldProps) => (
                  <Input
                    {...fieldProps}
                    type="url"
                    placeholder="https://maps.google.com/?q=..."
                    value={mapsUrl}
                    onChange={(event) => setMapsUrl(event.target.value)}
                  />
                )}
              </FormField>
            </div>
          </div>
        </div>

        <div className="admin-loc-form-row">
          <h4 className="admin-loc-row-label">Layanan Fulfillment</h4>
          <div className="admin-loc-row-fields">
            <AdminBranchFulfillmentBox
              allowPickup={allowPickup}
              allowDelivery={allowDelivery}
              fulfillmentReviewed={fulfillmentReviewed}
              reviewError={
                mergedFieldErrors.fulfillmentReviewedForProduction?.[0]
              }
              onAllowPickupChange={setAllowPickup}
              onAllowDeliveryChange={setAllowDelivery}
              onFulfillmentReviewedChange={setFulfillmentReviewed}
            />
          </div>
        </div>

        <div className="admin-loc-card-footer">
          <Button
            type="submit"
            variant="primary"
            size="sm"
            loading={isPending}
            loadingLabel="Menyimpan..."
          >
            <span>Simpan</span>
          </Button>
        </div>
      </form>

      <ConfirmDialog
        open={pendingPayload !== null}
        onOpenChange={(open) => {
          if (!open && !isPending) {
            setPendingPayload(null);
          }
        }}
        title="Simpan pengaturan cabang?"
        description={`Perubahan profil cabang ${branch.name} akan langsung diterapkan.`}
        confirmLabel="Ya, Simpan"
        loadingLabel="Menyimpan..."
        isLoading={isPending}
        onConfirm={() => void handleConfirmSave()}
      />
    </Card>
  );
}
