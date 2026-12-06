'use client';

import { Search } from 'lucide-react';
import type { ChangeEventHandler } from 'react';

import { Input } from '@/components/ui/input';
import { cn } from '@/utils';

interface AdminSearchInputProps {
  id?: string;
  value: string;
  onChange: ChangeEventHandler<HTMLInputElement>;
  placeholder: string;
  ariaLabel?: string;
  wrapperClassName?: string;
  iconClassName?: string;
  inputClassName?: string;
  className?: string;
}

export function AdminSearchInput({
  id,
  value,
  onChange,
  placeholder,
  ariaLabel,
  wrapperClassName,
  iconClassName,
  inputClassName,
  className,
}: AdminSearchInputProps) {
  return (
    <div className={cn(wrapperClassName, className)}>
      <Search size={15} aria-hidden="true" className={iconClassName} />
      <Input
        id={id}
        type="search"
        sizeVariant="compact"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        aria-label={ariaLabel}
        className={inputClassName}
      />
    </div>
  );
}
