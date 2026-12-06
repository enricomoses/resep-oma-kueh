'use client';

import { X } from 'lucide-react';

import { cn } from '@/utils';

interface DatePickerFooterProps {
  isTodaySelectable: boolean;
  canClear: boolean;
  onToday: () => void;
  onClear: () => void;
  onDone: () => void;
  className?: string;
}

export function DatePickerFooter({
  isTodaySelectable,
  canClear,
  onToday,
  onClear,
  onDone,
  className,
}: DatePickerFooterProps) {
  return (
    <div className={cn('ui-date-footer', className)}>
      <button
        type="button"
        className="ui-date-footer-btn"
        disabled={!isTodaySelectable}
        onClick={onToday}
      >
        Hari ini
      </button>

      <div className="ui-date-footer-actions">
        {canClear ? (
          <button
            type="button"
            className="ui-date-footer-btn ui-date-footer-btn--clear"
            onClick={onClear}
          >
            <X size={14} aria-hidden="true" />
            Hapus
          </button>
        ) : null}
        <button
          type="button"
          className="ui-date-footer-btn ui-date-footer-btn--done"
          onClick={onDone}
        >
          Selesai
        </button>
      </div>
    </div>
  );
}
