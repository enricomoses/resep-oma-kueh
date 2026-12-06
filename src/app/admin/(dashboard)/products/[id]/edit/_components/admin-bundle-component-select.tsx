'use client';

import type { ChangeEventHandler } from 'react';

import { Select } from '@/components/ui/select';
import type { AdminReferenceComponentVariant } from '@/types/admin-catalog';

interface AdminBundleComponentSelectProps {
  id?: string;
  'aria-describedby'?: string;
  'aria-invalid'?: boolean;
  value: string;
  placeholder: string;
  eligibleComponents: readonly AdminReferenceComponentVariant[];
  onChange: ChangeEventHandler<HTMLSelectElement>;
  className?: string;
}

export function AdminBundleComponentSelect({
  value,
  placeholder,
  eligibleComponents,
  onChange,
  className,
  ...fieldProps
}: AdminBundleComponentSelectProps) {
  return (
    <Select
      {...fieldProps}
      value={value}
      onChange={onChange}
      className={className}
    >
      <option value="">{placeholder}</option>
      {eligibleComponents.map((cv) => (
        <option key={cv.id} value={cv.id}>
          {cv.productName} · {cv.variantName} ({cv.sku})
          {cv.isGlutenFreeVerified ? ' [GF]' : ''}
        </option>
      ))}
    </Select>
  );
}
