import type { ComponentPropsWithRef, ReactNode } from 'react';

import { cn } from '@/utils';

interface CheckboxProps extends Omit<ComponentPropsWithRef<'input'>, 'type'> {
  label: ReactNode;
  inputClassName?: string;
  labelClassName?: string;
}

export function Checkbox({
  label,
  className,
  inputClassName,
  labelClassName,
  ...props
}: CheckboxProps) {
  return (
    <label className={cn('admin-checkbox-label', className)}>
      <input type="checkbox" {...props} className={inputClassName} />
      <span className={labelClassName}>{label}</span>
    </label>
  );
}
