'use client';

import {
  type Dispatch,
  type FormEvent,
  type SetStateAction,
  useState,
} from 'react';

import { AdminProductDescriptionFields } from '@/app/admin/(dashboard)/products/_components/admin-product-description-fields';
import { AdminProductFlagsFields } from '@/app/admin/(dashboard)/products/_components/admin-product-flags-fields';
import { ConfirmDialog } from '@/components/common/feedback/confirm-dialog';
import { ActionLink } from '@/components/ui/action-link';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Feedback } from '@/components/ui/feedback';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { ADMIN_CATALOG_COPY } from '@/constants/admin-catalog.constant';
import { ROUTES } from '@/constants/routes.constant';
import type { ProductCreateFormState } from '@/hooks/use-admin-product-create';
import type { AdminProductType } from '@/types/admin-catalog';

interface AdminProductCreateFormProps {
  formState: ProductCreateFormState;
  setFormState: Dispatch<SetStateAction<ProductCreateFormState>>;
  formError: string | null;
  fieldErrors: Record<string, string[]>;
  isPending: boolean;
  onNameChange: (value: string) => void;
  onSlugChange: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

/** Step-1 form card for creating a draft bakery product before full SKU configuration. */
export function AdminProductCreateForm({
  formState,
  setFormState,
  formError,
  fieldErrors,
  isPending,
  onNameChange,
  onSlugChange,
  onSubmit,
}: AdminProductCreateFormProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);

  function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setConfirmOpen(true);
  }

  function handleConfirmSave() {
    setConfirmOpen(false);
    onSubmit({ preventDefault: () => {} } as FormEvent<HTMLFormElement>);
  }

  return (
    <Card tone="surface" className="admin-editor-create-card">
      <form onSubmit={handleFormSubmit} className="admin-form" noValidate>
        {formError ? (
          <Feedback tone="error" title={formError} announce />
        ) : null}

        <div className="admin-editor-form-group">
          <h3 className="admin-editor-group-title">Identitas Produk</h3>
          <div className="admin-form-row-2">
            <FormField
              label={ADMIN_CATALOG_COPY.PRODUCTS.NAME_LABEL}
              required
              error={fieldErrors.name?.[0]}
            >
              {(props) => (
                <Input
                  {...props}
                  value={formState.name}
                  onChange={(e) => onNameChange(e.target.value)}
                />
              )}
            </FormField>

            <FormField
              label={ADMIN_CATALOG_COPY.PRODUCTS.SLUG_LABEL}
              required
              helper={ADMIN_CATALOG_COPY.PRODUCTS.SLUG_HELP_CREATE}
              error={fieldErrors.slug?.[0]}
            >
              {(props) => (
                <Input
                  {...props}
                  value={formState.slug}
                  onChange={(e) => onSlugChange(e.target.value)}
                />
              )}
            </FormField>
          </div>

          <div className="admin-form-row-2">
            <FormField
              label={ADMIN_CATALOG_COPY.PRODUCTS.TYPE_LABEL}
              required
              error={fieldErrors.productType?.[0]}
            >
              {(props) => (
                <Select
                  {...props}
                  value={formState.productType}
                  onChange={(e) =>
                    setFormState((prev) => ({
                      ...prev,
                      productType: e.target.value as AdminProductType,
                    }))
                  }
                >
                  <option value="simple">
                    {ADMIN_CATALOG_COPY.PRODUCTS.TYPE_LABELS.simple}
                  </option>
                  <option value="variants">
                    {ADMIN_CATALOG_COPY.PRODUCTS.TYPE_LABELS.variants}
                  </option>
                  <option value="bundle">
                    {ADMIN_CATALOG_COPY.PRODUCTS.TYPE_LABELS.bundle}
                  </option>
                </Select>
              )}
            </FormField>

            <FormField
              label={ADMIN_CATALOG_COPY.PRODUCTS.SORT_LABEL}
              required
              error={fieldErrors.sortOrder?.[0]}
            >
              {(props) => (
                <Input
                  {...props}
                  type="number"
                  min={0}
                  max={9999}
                  value={formState.sortOrder}
                  onChange={(e) =>
                    setFormState((prev) => ({
                      ...prev,
                      sortOrder: e.target.value,
                    }))
                  }
                />
              )}
            </FormField>
          </div>
        </div>

        <div className="admin-editor-form-group">
          <h3 className="admin-editor-group-title">Deskripsi &amp; Catatan</h3>
          <AdminProductDescriptionFields
            values={formState}
            onChange={(patch) =>
              setFormState((prev) => ({ ...prev, ...patch }))
            }
            fieldErrors={fieldErrors}
            twoColNotes
          />
        </div>

        <div className="admin-editor-form-group">
          <h3 className="admin-editor-group-title">Penanda Katalog</h3>
          <AdminProductFlagsFields
            values={formState}
            onChange={(patch) =>
              setFormState((prev) => ({ ...prev, ...patch }))
            }
          />
        </div>

        <div className="admin-editor-form-footer">
          <ActionLink href={ROUTES.ADMIN_PRODUCTS} variant="ghost" size="sm">
            {ADMIN_CATALOG_COPY.PRODUCTS.CANCEL}
          </ActionLink>
          <Button
            type="submit"
            variant="primary"
            loading={isPending}
            loadingLabel="Menyimpan..."
          >
            Simpan
          </Button>
        </div>
      </form>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={(nextOpen) => {
          if (!nextOpen && !isPending) {
            setConfirmOpen(false);
          }
        }}
        title="Simpan draf produk?"
        description="Produk akan dibuat sebagai draf lalu dilanjutkan ke konfigurasi SKU."
        confirmLabel="Ya, Simpan"
        loadingLabel="Menyimpan..."
        isLoading={isPending}
        onConfirm={handleConfirmSave}
      />
    </Card>
  );
}
