'use client';

import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ADMIN_CATALOG_COPY } from '@/constants/admin-catalog.constant';
import { cn } from '@/utils';

export interface ProductDescriptionFieldsValue {
  shortDescription: string;
  description: string;
  ingredientsInfo: string;
  storageInstructions: string;
}

interface AdminProductDescriptionFieldsProps {
  values: ProductDescriptionFieldsValue;
  onChange: (patch: Partial<ProductDescriptionFieldsValue>) => void;
  fieldErrors?: Record<string, string[]>;
  errorKeyPrefix?: string;
  twoColNotes?: boolean;
  className?: string;
}

export function AdminProductDescriptionFields({
  values,
  onChange,
  fieldErrors = {},
  errorKeyPrefix = '',
  twoColNotes = false,
  className,
}: AdminProductDescriptionFieldsProps) {
  const err = (key: string) => fieldErrors[`${errorKeyPrefix}${key}`]?.[0];

  const notesFields = (
    <>
      <FormField
        label={ADMIN_CATALOG_COPY.PRODUCTS.INGREDIENTS_LABEL}
        error={err('ingredientsInfo')}
      >
        {(props) => (
          <Textarea
            {...props}
            rows={2}
            value={values.ingredientsInfo}
            onChange={(event) =>
              onChange({ ingredientsInfo: event.target.value })
            }
          />
        )}
      </FormField>

      <FormField
        label={ADMIN_CATALOG_COPY.PRODUCTS.STORAGE_LABEL}
        error={err('storageInstructions')}
      >
        {(props) => (
          <Textarea
            {...props}
            rows={2}
            value={values.storageInstructions}
            onChange={(event) =>
              onChange({ storageInstructions: event.target.value })
            }
          />
        )}
      </FormField>
    </>
  );

  return (
    <div className={cn(className)}>
      <FormField
        label={ADMIN_CATALOG_COPY.PRODUCTS.SHORT_DESC_LABEL}
        error={err('shortDescription')}
      >
        {(props) => (
          <Input
            {...props}
            value={values.shortDescription}
            onChange={(event) =>
              onChange({ shortDescription: event.target.value })
            }
          />
        )}
      </FormField>

      <FormField
        label={ADMIN_CATALOG_COPY.PRODUCTS.DESC_LABEL}
        error={err('description')}
      >
        {(props) => (
          <Textarea
            {...props}
            rows={3}
            value={values.description}
            onChange={(event) => onChange({ description: event.target.value })}
          />
        )}
      </FormField>

      {twoColNotes ? (
        <div className="admin-form-row-2">{notesFields}</div>
      ) : (
        notesFields
      )}
    </div>
  );
}
