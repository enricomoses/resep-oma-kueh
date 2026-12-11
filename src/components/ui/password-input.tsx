'use client';

import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import type { ComponentPropsWithRef } from 'react';

import { UI_COPY } from '@/constants/ui.constant';
import { cn } from '@/utils';

import { Input } from './input';

interface PasswordInputProps extends Omit<
  ComponentPropsWithRef<'input'>,
  'type'
> {
  sizeVariant?: 'regular' | 'compact';
  showLabel?: string;
  hideLabel?: string;
}

/** Accessible password input with show/hide visibility toggle. */
export function PasswordInput({
  className,
  sizeVariant = 'regular',
  showLabel = UI_COPY.SHOW_PASSWORD,
  hideLabel = UI_COPY.HIDE_PASSWORD,
  id,
  disabled,
  ...props
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="ui-password-input">
      <Input
        {...props}
        id={id}
        type={visible ? 'text' : 'password'}
        sizeVariant={sizeVariant}
        disabled={disabled}
        spellCheck={false}
        autoCapitalize="none"
        className={cn('ui-password-input-field', className)}
      />
      <button
        type="button"
        className="ui-password-toggle"
        onClick={() => setVisible((prev) => !prev)}
        onMouseDown={(event) => event.preventDefault()}
        disabled={disabled}
        aria-label={visible ? hideLabel : showLabel}
        aria-pressed={visible}
        aria-controls={id}
      >
        {visible ? (
          <EyeOff size={18} aria-hidden="true" />
        ) : (
          <Eye size={18} aria-hidden="true" />
        )}
      </button>
    </div>
  );
}
