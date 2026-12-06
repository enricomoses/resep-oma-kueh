'use client';

import { Checkbox } from '@/components/ui/checkbox';
import { ADMIN_CATALOG_COPY } from '@/constants/admin-catalog.constant';
import { cn } from '@/utils';

export interface ProductFlagsValue {
  needsOwnerReview?: boolean;
  isFeatured: boolean;
  isBestSeller: boolean;
  isNew: boolean;
}

interface AdminProductFlagsFieldsProps {
  values: ProductFlagsValue;
  onChange: (patch: Partial<ProductFlagsValue>) => void;
  showOwnerReview?: boolean;
  className?: string;
}

export function AdminProductFlagsFields({
  values,
  onChange,
  showOwnerReview = false,
  className,
}: AdminProductFlagsFieldsProps) {
  return (
    <div className={cn('admin-editor-checkbox-panel', className)}>
      {showOwnerReview ? (
        <Checkbox
          label={ADMIN_CATALOG_COPY.PRODUCTS.REVIEW_CHECKBOX}
          checked={Boolean(values.needsOwnerReview)}
          onChange={(event) =>
            onChange({ needsOwnerReview: event.target.checked })
          }
        />
      ) : null}

      <Checkbox
        label={ADMIN_CATALOG_COPY.PRODUCTS.FEATURED_CHECKBOX}
        checked={values.isFeatured}
        onChange={(event) => onChange({ isFeatured: event.target.checked })}
      />

      <Checkbox
        label={ADMIN_CATALOG_COPY.PRODUCTS.BEST_SELLER_CHECKBOX}
        checked={values.isBestSeller}
        onChange={(event) => onChange({ isBestSeller: event.target.checked })}
      />

      <Checkbox
        label={ADMIN_CATALOG_COPY.PRODUCTS.NEW_CHECKBOX}
        checked={values.isNew}
        onChange={(event) => onChange({ isNew: event.target.checked })}
      />
    </div>
  );
}
