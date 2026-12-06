'use client';

import type { Dispatch, SetStateAction } from 'react';

import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { ADMIN_CATALOG_COPY } from '@/constants/admin-catalog.constant';
import type {
  AdminCatalogStatus,
  AdminProductType,
  ProductDialogFormState,
} from '@/types/admin-catalog';

import { AdminProductDescriptionFields } from './admin-product-description-fields';
import { AdminProductFlagsFields } from './admin-product-flags-fields';

interface AdminProductDialogFieldsProps {
  formState: ProductDialogFormState;
  setFormState: Dispatch<SetStateAction<ProductDialogFormState>>;
  onNameChange: (nextName: string) => void;
  fieldErrors: Record<string, string[]>;
}

/** Input fields for creating or editing a catalog product inside the admin modal dialog. */
export function AdminProductDialogFields({
  formState,
  setFormState,
  onNameChange,
  fieldErrors,
}: AdminProductDialogFieldsProps) {
  return (
    <>
      <FormField
        label={ADMIN_CATALOG_COPY.PRODUCTS.NAME_LABEL}
        required
        error={fieldErrors.name?.[0]}
      >
        {(props) => (
          <Input
            {...props}
            value={formState.name}
            onChange={(event) => onNameChange(event.target.value)}
          />
        )}
      </FormField>

      <FormField
        label={ADMIN_CATALOG_COPY.PRODUCTS.SLUG_LABEL}
        required={formState.mode === 'create'}
        helper={
          formState.mode === 'create'
            ? ADMIN_CATALOG_COPY.PRODUCTS.SLUG_HELP_CREATE
            : ADMIN_CATALOG_COPY.PRODUCTS.SLUG_HELP_LOCKED
        }
        error={fieldErrors.slug?.[0]}
      >
        {(props) => (
          <Input
            {...props}
            value={formState.slug}
            readOnly={formState.mode === 'edit'}
            disabled={formState.mode === 'edit'}
            onChange={(event) =>
              setFormState((prev) => ({
                ...prev,
                slug: event.target.value,
                slugTouched: true,
              }))
            }
          />
        )}
      </FormField>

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
              onChange={(event) =>
                setFormState((prev) => ({
                  ...prev,
                  productType: event.target.value as AdminProductType,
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
              onChange={(event) =>
                setFormState((prev) => ({
                  ...prev,
                  sortOrder: event.target.value,
                }))
              }
            />
          )}
        </FormField>
      </div>

      {formState.mode === 'edit' ? (
        <FormField
          label={ADMIN_CATALOG_COPY.PRODUCTS.STATUS_LABEL}
          required
          error={fieldErrors.status?.[0]}
        >
          {(props) => (
            <Select
              {...props}
              value={formState.status}
              onChange={(event) =>
                setFormState((prev) => ({
                  ...prev,
                  status: event.target.value as AdminCatalogStatus,
                }))
              }
            >
              <option value="draft">
                {ADMIN_CATALOG_COPY.PRODUCTS.STATUS_LABELS.draft}
              </option>
              <option value="published">
                {ADMIN_CATALOG_COPY.PRODUCTS.STATUS_LABELS.published}
              </option>
              <option value="archived">
                {ADMIN_CATALOG_COPY.PRODUCTS.STATUS_LABELS.archived}
              </option>
            </Select>
          )}
        </FormField>
      ) : null}

      <AdminProductDescriptionFields
        values={formState}
        onChange={(patch) => setFormState((prev) => ({ ...prev, ...patch }))}
        fieldErrors={fieldErrors}
      />

      <AdminProductFlagsFields
        values={formState}
        onChange={(patch) => setFormState((prev) => ({ ...prev, ...patch }))}
        showOwnerReview
        className="admin-checkbox-group"
      />
    </>
  );
}
