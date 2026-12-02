import { useState } from 'react';
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  isAfter,
  isBefore,
  isSameDay,
  isSameMonth,
  startOfMonth,
  startOfWeek,
  subMonths } from
'date-fns';
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { localeFor, parseISODate, toISODate } from '../../utils/format';
import { cn, focusRing } from '../../utils/styles';

interface CalendarProps {
  value: string | null;
  onSelect: (iso: string) => void;
  minDate: Date;
  maxDate: Date;
  isDateDisabled: (date: Date) => boolean;
  invalid?: boolean;
}

export function Calendar({ value, onSelect, minDate, maxDate, isDateDisabled, invalid }: CalendarProps) {
  const { t, lang } = useLanguage();
  const locale = localeFor(lang);
  const selected = value ? parseISODate(value) : null;
  const [month, setMonth] = useState(() => startOfMonth(selected ?? minDate));

  const gridStart = startOfWeek(startOfMonth(month), { weekStartsOn: 1 });
  const days = eachDayOfInterval({ start: gridStart, end: endOfWeek(endOfMonth(month), { weekStartsOn: 1 }) });
  const weekdays = days.slice(0, 7).map((d) => ({
    short: new Intl.DateTimeFormat(locale, { weekday: 'narrow' }).format(d),
    long: new Intl.DateTimeFormat(locale, { weekday: 'long' }).format(d)
  }));
  const monthLabel = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(month);
  const canPrev = isAfter(month, startOfMonth(minDate));
  const canNext = !isAfter(addMonths(month, 1), maxDate);
  const today = new Date();

  const navBtn = cn(
    'grid h-9 w-9 place-items-center rounded-full text-ink transition-colors duration-150 hover:bg-canvas disabled:cursor-not-allowed disabled:opacity-30',
    focusRing
  );

  return (
    <div className={cn('rounded-2xl border p-4', invalid ? 'border-danger-600' : 'border-line')}>
      <div className="flex items-center justify-between">
        <button type="button" className={navBtn} onClick={() => setMonth((m) => subMonths(m, 1))} disabled={!canPrev} aria-label={t('cal.prev')}>
          <ChevronLeftIcon className="h-4 w-4" aria-hidden="true" />
        </button>
        <p className="text-sm font-semibold capitalize text-ink" aria-live="polite">
          {monthLabel}
        </p>
        <button type="button" className={navBtn} onClick={() => setMonth((m) => addMonths(m, 1))} disabled={!canNext} aria-label={t('cal.next')}>
          <ChevronRightIcon className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="mt-3 grid grid-cols-7 gap-1 text-center">
        {weekdays.map((w) =>
        <abbr key={w.long} title={w.long} className="py-1 text-xs font-medium uppercase text-ink-muted no-underline">
            {w.short}
          </abbr>
        )}
        {days.map((day) => {
          if (!isSameMonth(day, month)) return <span key={day.toISOString()} aria-hidden="true" />;
          const disabled =
          isBefore(day, new Date(minDate.getFullYear(), minDate.getMonth(), minDate.getDate())) ||
          isAfter(day, maxDate) ||
          isDateDisabled(day);
          const isSelected = selected ? isSameDay(day, selected) : false;
          const isToday = isSameDay(day, today);
          const fullLabel = new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long' }).format(day);
          return (
            <button
              key={day.toISOString()}
              type="button"
              disabled={disabled}
              onClick={() => onSelect(toISODate(day))}
              aria-pressed={isSelected}
              aria-label={disabled ? `${fullLabel}, ${t('cal.unavailable')}` : fullLabel}
              className={cn(
                'relative mx-auto grid h-10 w-10 place-items-center rounded-full text-sm tabular-nums transition-colors duration-150',
                focusRing,
                isSelected && 'bg-brand-600 font-semibold text-white',
                !isSelected && !disabled && 'font-medium text-ink hover:bg-brand-50',
                disabled && 'cursor-not-allowed text-ink-muted/50 line-through decoration-ink-muted/40'
              )}>
              
              {day.getDate()}
              {isToday && !isSelected &&
              <span className="absolute bottom-1 h-1 w-1 rounded-full bg-brand-600" aria-hidden="true" />
              }
            </button>);

        })}
      </div>
    </div>);

}