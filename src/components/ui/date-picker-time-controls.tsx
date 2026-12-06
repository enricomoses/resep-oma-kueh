'use client';

import {
  DropdownSelect,
  type DropdownOption,
} from '@/components/ui/dropdown-select';
import { cn } from '@/utils';
import { padTwo } from '@/utils/calendar';

const HOUR_OPTIONS: DropdownOption[] = Array.from({ length: 24 }, (_, idx) => {
  const padded = padTwo(idx);
  return { value: padded, label: padded };
});

const MINUTE_OPTIONS: DropdownOption[] = Array.from(
  { length: 60 },
  (_, idx) => {
    const padded = padTwo(idx);
    return { value: padded, label: padded };
  },
);

interface DatePickerTimeControlsProps {
  hour: string;
  minute: string;
  onTimeChange: (hour: string, minute: string) => void;
  label?: string;
  className?: string;
}

export function DatePickerTimeControls({
  hour,
  minute,
  onTimeChange,
  label = 'Waktu (WIB)',
  className,
}: DatePickerTimeControlsProps) {
  return (
    <div className={cn('ui-date-time-row', className)}>
      <span className="ui-date-time-label">{label}</span>
      <div className="ui-date-time-controls">
        <DropdownSelect
          variant="field"
          sizeVariant="compact"
          aria-label="Pilih jam"
          className="ui-date-time-select"
          options={HOUR_OPTIONS}
          value={hour}
          onChange={(nextHour) => onTimeChange(nextHour, minute)}
        />
        <span className="ui-date-time-sep" aria-hidden="true">
          :
        </span>
        <DropdownSelect
          variant="field"
          sizeVariant="compact"
          aria-label="Pilih menit"
          className="ui-date-time-select"
          options={MINUTE_OPTIONS}
          value={minute}
          onChange={(nextMinute) => onTimeChange(hour, nextMinute)}
        />
      </div>
    </div>
  );
}
