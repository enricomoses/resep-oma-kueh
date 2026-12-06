'use client';

import { Calendar } from 'lucide-react';
import {
  type AriaAttributes,
  type ChangeEventHandler,
  type CSSProperties,
  type FocusEventHandler,
  type Ref,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';

import { DatePickerCalendar } from '@/components/ui/date-picker-calendar';
import { DatePickerFooter } from '@/components/ui/date-picker-footer';
import { DatePickerTimeControls } from '@/components/ui/date-picker-time-controls';
import type { DropdownOption } from '@/components/ui/dropdown-select';
import { cn } from '@/utils';
import {
  formatDisplayDate,
  formatIsoDate,
  formatIsoDateTime,
  getCalendarGrid,
  isIsoDateWithinBounds,
  parseIsoDateParts,
} from '@/utils/calendar';

interface DatePickerProps {
  id?: string;
  name?: string;
  mode?: 'date' | 'datetime';
  value?: string;
  defaultValue?: string;
  min?: string;
  max?: string;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  sizeVariant?: 'regular' | 'compact';
  className?: string;
  ref?: Ref<HTMLInputElement>;
  'aria-label'?: string;
  'aria-labelledby'?: string;
  'aria-describedby'?: string;
  'aria-invalid'?: AriaAttributes['aria-invalid'];
  onChange?: ChangeEventHandler<HTMLInputElement>;
  onValueChange?: (value: string) => void;
  onBlur?: FocusEventHandler<HTMLInputElement>;
  onFocus?: FocusEventHandler<HTMLInputElement>;
}

function getLocalTodayIso(): string {
  const now = new Date();
  return formatIsoDate(now.getFullYear(), now.getMonth(), now.getDate());
}

export function DatePicker({
  id,
  name,
  mode = 'date',
  value,
  defaultValue,
  min,
  max,
  placeholder,
  disabled = false,
  required = false,
  sizeVariant = 'regular',
  className,
  ref,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  'aria-describedby': ariaDescribedBy,
  'aria-invalid': ariaInvalid,
  onChange,
  onValueChange,
  onBlur,
  onFocus,
}: DatePickerProps) {
  const [open, setOpen] = useState(false);
  const [todayIso, setTodayIso] = useState('');
  const [uncontrolledValue, setUncontrolledValue] = useState<string>(
    () => defaultValue ?? '',
  );
  const [viewYear, setViewYear] = useState<number>(() => {
    const parsed = parseIsoDateParts(value ?? defaultValue ?? min ?? '');
    return parsed?.year ?? 2026;
  });
  const [viewMonthIndex, setViewMonthIndex] = useState<number>(() => {
    const parsed = parseIsoDateParts(value ?? defaultValue ?? min ?? '');
    return parsed?.monthIndex ?? 0;
  });

  const containerRef = useRef<HTMLDivElement>(null);
  const nativeInputRef = useRef<HTMLInputElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const [popoverStyle, setPopoverStyle] = useState<CSSProperties | undefined>(
    undefined,
  );
  const dialogId = useId();

  const resolvedValue = value !== undefined ? value : uncontrolledValue;
  const includeTime = mode === 'datetime';
  const parsedValue = useMemo(
    () => parseIsoDateParts(resolvedValue),
    [resolvedValue],
  );
  const minDatePart = min ? min.slice(0, 10) : undefined;
  const maxDatePart = max ? max.slice(0, 10) : undefined;

  useEffect(() => {
    if (value !== undefined || !nativeInputRef.current) return;
    const domValue = nativeInputRef.current.value;
    if (domValue !== uncontrolledValue) {
      setUncontrolledValue(domValue);
    }
  }, [value, uncontrolledValue]);

  const updatePopoverPosition = useCallback(() => {
    if (typeof window === 'undefined' || window.innerWidth < 640) {
      setPopoverStyle(undefined);
      return;
    }
    const triggerEl = triggerRef.current;
    if (!triggerEl) return;

    const triggerRect = triggerEl.getBoundingClientRect();
    const popoverRect = popoverRef.current?.getBoundingClientRect();
    const popoverWidth = popoverRect?.width || 344;
    const popoverHeight = popoverRect?.height || (includeTime ? 410 : 350);
    const margin = 16;
    const gap = 8;

    const left = Math.max(
      margin,
      Math.min(triggerRect.left, window.innerWidth - popoverWidth - margin),
    );
    const fitsBelow =
      triggerRect.bottom + gap + popoverHeight <= window.innerHeight - margin;
    const top = fitsBelow
      ? triggerRect.bottom + gap
      : Math.max(margin, triggerRect.top - popoverHeight - gap);

    setPopoverStyle({
      position: 'fixed',
      top: `${Math.round(top)}px`,
      left: `${Math.round(left)}px`,
      right: 'auto',
      transform: 'none',
      marginInline: 0,
    });
  }, [includeTime]);

  useEffect(() => {
    if (!open) return;

    const rafId = window.requestAnimationFrame(updatePopoverPosition);

    const handlePointerDown = (event: PointerEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    window.addEventListener('resize', updatePopoverPosition);
    window.addEventListener('scroll', updatePopoverPosition, true);
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', updatePopoverPosition);
      window.removeEventListener('scroll', updatePopoverPosition, true);
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, updatePopoverPosition]);

  const assignInputRef = (node: HTMLInputElement | null) => {
    nativeInputRef.current = node;
    if (!ref) return;
    if (typeof ref === 'function') {
      ref(node);
    } else {
      ref.current = node;
    }
  };

  const emitValue = (nextValue: string) => {
    const inputEl = nativeInputRef.current;
    if (inputEl) {
      const nativeSetter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        'value',
      )?.set;
      nativeSetter?.call(inputEl, nextValue);
      inputEl.dispatchEvent(new Event('change', { bubbles: true }));
    } else if (value === undefined) {
      setUncontrolledValue(nextValue);
    }
    onValueChange?.(nextValue);
  };

  const handleOpenToggle = () => {
    if (disabled) return;
    const currentToday = getLocalTodayIso();
    setTodayIso(currentToday);
    setOpen((prev) => {
      const next = !prev;
      if (next) {
        const anchor =
          parsedValue ??
          parseIsoDateParts(currentToday || minDatePart || '') ??
          null;
        if (anchor) {
          setViewYear(anchor.year);
          setViewMonthIndex(anchor.monthIndex);
        }
      }
      return next;
    });
  };

  const handlePrevMonth = () => {
    if (viewMonthIndex === 0) {
      setViewYear((y) => y - 1);
      setViewMonthIndex(11);
    } else {
      setViewMonthIndex((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonthIndex === 11) {
      setViewYear((y) => y + 1);
      setViewMonthIndex(0);
    } else {
      setViewMonthIndex((m) => m + 1);
    }
  };

  const handleDaySelect = (day: number) => {
    const isoDate = formatIsoDate(viewYear, viewMonthIndex, day);
    if (!isIsoDateWithinBounds(isoDate, minDatePart, maxDatePart)) return;

    if (includeTime) {
      const hour = parsedValue?.hour ?? '09';
      const minute = parsedValue?.minute ?? '00';
      emitValue(formatIsoDateTime(viewYear, viewMonthIndex, day, hour, minute));
      return;
    }

    emitValue(isoDate);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const handleTimeChange = (nextHour: string, nextMinute: string) => {
    const fallback =
      parsedValue ??
      parseIsoDateParts(todayIso || formatIsoDate(viewYear, viewMonthIndex, 1));
    const targetYear = fallback?.year ?? viewYear;
    const targetMonth = fallback?.monthIndex ?? viewMonthIndex;
    const targetDay = fallback?.day ?? 1;
    emitValue(
      formatIsoDateTime(
        targetYear,
        targetMonth,
        targetDay,
        nextHour,
        nextMinute,
      ),
    );
  };

  const handleTodayClick = () => {
    const targetIso = todayIso || getLocalTodayIso();
    const parsedToday = parseIsoDateParts(targetIso);
    if (!parsedToday) return;
    setViewYear(parsedToday.year);
    setViewMonthIndex(parsedToday.monthIndex);
    if (!isIsoDateWithinBounds(targetIso, minDatePart, maxDatePart)) return;

    if (includeTime) {
      const hour = parsedValue?.hour ?? '09';
      const minute = parsedValue?.minute ?? '00';
      emitValue(
        formatIsoDateTime(
          parsedToday.year,
          parsedToday.monthIndex,
          parsedToday.day,
          hour,
          minute,
        ),
      );
      return;
    }

    emitValue(targetIso);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const baseYear = parseIsoDateParts(todayIso)?.year ?? viewYear;
  const minYear = minDatePart
    ? (parseIsoDateParts(minDatePart)?.year ?? baseYear - 5)
    : baseYear - 5;
  const maxYear = maxDatePart
    ? (parseIsoDateParts(maxDatePart)?.year ?? baseYear + 5)
    : baseYear + 5;
  const startYear = Math.min(minYear, viewYear, parsedValue?.year ?? viewYear);
  const endYear = Math.max(maxYear, viewYear, parsedValue?.year ?? viewYear);

  const yearOptions: DropdownOption[] = [];
  for (let y = startYear; y <= endYear; y += 1) {
    yearOptions.push({ value: String(y), label: String(y) });
  }

  const calendarCells = useMemo(
    () => getCalendarGrid(viewYear, viewMonthIndex),
    [viewYear, viewMonthIndex],
  );

  const formattedDisplay = formatDisplayDate(resolvedValue, includeTime);
  const resolvedPlaceholder =
    placeholder ?? (includeTime ? 'Pilih tanggal & waktu' : 'Pilih tanggal');
  const isTodaySelectable =
    Boolean(todayIso) &&
    isIsoDateWithinBounds(todayIso, minDatePart, maxDatePart);

  return (
    <div
      ref={containerRef}
      className={cn('ui-date-picker', open && 'is-open', className)}
    >
      <input
        ref={assignInputRef}
        type="text"
        readOnly
        name={name}
        value={value}
        defaultValue={value === undefined ? defaultValue : undefined}
        disabled={disabled}
        required={required}
        tabIndex={-1}
        aria-hidden="true"
        className="ui-date-native"
        onFocus={(event) => {
          onFocus?.(event);
          triggerRef.current?.focus();
        }}
        onBlur={onBlur}
        onChange={(event) => {
          if (value === undefined) {
            setUncontrolledValue(event.target.value);
          }
          onChange?.(event);
        }}
      />

      <button
        ref={triggerRef}
        id={id}
        type="button"
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-controls={open ? dialogId : undefined}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        aria-describedby={ariaDescribedBy}
        data-invalid={
          ariaInvalid === true || ariaInvalid === 'true' ? 'true' : undefined
        }
        disabled={disabled}
        className={cn(
          'ui-control ui-date-trigger',
          sizeVariant === 'compact' && 'ui-control--compact',
        )}
        onClick={handleOpenToggle}
        onBlur={(event) => {
          if (
            !containerRef.current?.contains(event.relatedTarget as Node | null)
          ) {
            nativeInputRef.current?.dispatchEvent(
              new FocusEvent('focusout', { bubbles: true }),
            );
          }
        }}
      >
        <span
          className={cn(
            'ui-date-trigger-text',
            !formattedDisplay && 'is-placeholder',
          )}
        >
          {formattedDisplay || resolvedPlaceholder}
        </span>
        <Calendar
          size={18}
          aria-hidden="true"
          className="ui-date-trigger-icon"
        />
      </button>

      {open ? (
        <>
          <div
            className="ui-date-backdrop"
            aria-hidden="true"
            onClick={() => setOpen(false)}
          />
          <div
            ref={popoverRef}
            id={dialogId}
            role="dialog"
            aria-label={
              includeTime ? 'Pemilih tanggal dan waktu' : 'Pemilih tanggal'
            }
            style={popoverStyle}
            className="ui-date-popover"
          >
            <DatePickerCalendar
              viewYear={viewYear}
              viewMonthIndex={viewMonthIndex}
              yearOptions={yearOptions}
              calendarCells={calendarCells}
              selectedDate={parsedValue}
              todayIso={todayIso}
              minDatePart={minDatePart}
              maxDatePart={maxDatePart}
              onPrevMonth={handlePrevMonth}
              onNextMonth={handleNextMonth}
              onMonthChange={setViewMonthIndex}
              onYearChange={setViewYear}
              onSelectDay={handleDaySelect}
            />

            {includeTime ? (
              <DatePickerTimeControls
                hour={parsedValue?.hour ?? '09'}
                minute={parsedValue?.minute ?? '00'}
                onTimeChange={handleTimeChange}
              />
            ) : null}

            <DatePickerFooter
              isTodaySelectable={isTodaySelectable}
              canClear={!required && Boolean(resolvedValue)}
              onToday={handleTodayClick}
              onClear={() => {
                emitValue('');
                setOpen(false);
                triggerRef.current?.focus();
              }}
              onDone={() => {
                setOpen(false);
                triggerRef.current?.focus();
              }}
            />
          </div>
        </>
      ) : null}
    </div>
  );
}
