'use client';

import type { ComponentPropsWithRef, WheelEvent } from 'react';

import { cn } from '@/utils';

interface InputProps extends ComponentPropsWithRef<'input'> {
  sizeVariant?: 'regular' | 'compact';
}

export function Input({
  className,
  sizeVariant = 'regular',
  type,
  onWheel,
  ...props
}: InputProps) {
  const handleWheel = (event: WheelEvent<HTMLInputElement>) => {
    if (type === 'number') {
      event.currentTarget.blur();
    }

    onWheel?.(event);
  };

  return (
    <input
      {...props}
      type={type}
      onWheel={type === 'number' ? handleWheel : onWheel}
      className={cn(
        'ui-control',
        sizeVariant === 'compact' && 'ui-control--compact',
        className,
      )}
    />
  );
}
