'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';

import {
  DropdownSelect,
  type DropdownOption,
} from '@/components/ui/dropdown-select';
import { cn } from '@/utils';
import {
  CALENDAR_MONTH_NAMES,
  CALENDAR_WEEKDAYS,
  formatIsoDate,
  isIsoDateWithinBounds,
} from '@/utils/calendar';

const MONTH_OPTIONS: DropdownOption[] = CALENDAR_MONTH_NAMES.map(
  (name, idx) => ({
    value: String(idx),
    label: name,
  }),
);

interface DatePickerCalendarProps {
  viewYear: number;
  viewMonthIndex: number;
  yearOptions: DropdownOption[];
  calendarCells: readonly (number | null)[];
  selectedDate: { year: number; monthIndex: number; day: number } | null;
  todayIso: string;
  minDatePart?: string;
  maxDatePart?: string;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onMonthChange: (monthIndex: number) => void;
  onYearChange: (year: number) => void;
  onSelectDay: (day: number) => void;
  className?: string;
}

export function DatePickerCalendar({
  viewYear,
  viewMonthIndex,
  yearOptions,
  calendarCells,
  selectedDate,
  todayIso,
  minDatePart,
  maxDatePart,
  onPrevMonth,
  onNextMonth,
  onMonthChange,
  onYearChange,
  onSelectDay,
  className,
}: DatePickerCalendarProps) {
  return (
    <div className={cn(className)}>
      <div className="ui-date-header">
        <button
          type="button"
          className="ui-date-nav-btn"
          aria-label="Bulan sebelumnya"
          onClick={onPrevMonth}
        >
          <ChevronLeft size={16} aria-hidden="true" />
        </button>

        <div className="ui-date-header-selects">
          <DropdownSelect
            variant="field"
            sizeVariant="compact"
            aria-label="Pilih bulan"
            className="ui-date-month-select"
            options={MONTH_OPTIONS}
            value={String(viewMonthIndex)}
            onChange={(nextMonth) =>
              onMonthChange(Number.parseInt(nextMonth, 10))
            }
          />
          <DropdownSelect
            variant="field"
            sizeVariant="compact"
            aria-label="Pilih tahun"
            className="ui-date-year-select"
            options={yearOptions}
            value={String(viewYear)}
            onChange={(nextYear) => onYearChange(Number.parseInt(nextYear, 10))}
          />
        </div>

        <button
          type="button"
          className="ui-date-nav-btn"
          aria-label="Bulan berikutnya"
          onClick={onNextMonth}
        >
          <ChevronRight size={16} aria-hidden="true" />
        </button>
      </div>

      <div className="ui-date-weekdays" aria-hidden="true">
        {CALENDAR_WEEKDAYS.map((dayName) => (
          <span key={dayName} className="ui-date-weekday">
            {dayName}
          </span>
        ))}
      </div>

      <div className="ui-date-grid" role="grid">
        {calendarCells.map((day, idx) => {
          if (day === null) {
            return (
              <span
                key={`empty-${idx}`}
                className="ui-date-day-empty"
                aria-hidden="true"
              />
            );
          }

          const cellIso = formatIsoDate(viewYear, viewMonthIndex, day);
          const isSelected =
            selectedDate !== null &&
            selectedDate.year === viewYear &&
            selectedDate.monthIndex === viewMonthIndex &&
            selectedDate.day === day;
          const isToday = todayIso === cellIso;
          const isOutOfBounds = !isIsoDateWithinBounds(
            cellIso,
            minDatePart,
            maxDatePart,
          );
          const monthLabel = CALENDAR_MONTH_NAMES[viewMonthIndex] ?? '';

          return (
            <button
              key={cellIso}
              type="button"
              disabled={isOutOfBounds}
              aria-label={`${day} ${monthLabel} ${viewYear}`}
              aria-pressed={isSelected}
              className={cn(
                'ui-date-day',
                isSelected && 'is-selected',
                isToday && 'is-today',
              )}
              onClick={() => onSelectDay(day)}
            >
              {day}
            </button>
          );
        })}
      </div>
    </div>
  );
}
