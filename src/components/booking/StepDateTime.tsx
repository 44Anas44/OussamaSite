import { useMemo } from 'react';
import { addDays, startOfDay } from 'date-fns';
import { CalendarDaysIcon } from 'lucide-react';
import { useSiteContent } from '../../contexts/SiteContentContext';
import { useLanguage } from '../../contexts/LanguageContext';
import type { TranslationKey } from '../../data/translations';
import type { BookingController } from '../../hooks/useBookingForm';
import { isSlotBooked, isSlotPast, slotsForDate } from '../../utils/booking';
import { formatLongDate, parseISODate } from '../../utils/format';
import { cn, focusRing } from '../../utils/styles';
import { Calendar } from './Calendar';
import { FieldError } from './FieldError';

export function StepDateTime({ booking }: {booking: BookingController;}) {
  const { t, lang } = useLanguage();
  const { content } = useSiteContent();
  const { state, errors, selectDate, selectTime, resourceKey } = booking;
  const today = useMemo(() => startOfDay(new Date()), []);
  const maxDate = useMemo(() => addDays(today, 60), [today]);
  const date = state.date;
  const slots = date ? slotsForDate(parseISODate(date), content.timeSlots) : null;
  const errorKey = errors.date ?? errors.time;
  const error = errorKey ? t(errorKey) : undefined;

  const isUnavailable = (time: string) => date ? isSlotBooked(date, time, resourceKey) || isSlotPast(date, time) : true;
  const allTaken = slots ? [...slots.morning, ...slots.afternoon].every(isUnavailable) : false;

  const renderGroup = (labelKey: TranslationKey, list: string[]) => {
    if (list.length === 0) return null;
    return (
      <div>
        <h3 className="text-sm font-semibold text-ink">{t(labelKey)}</h3>
        <ul className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
          {list.map((time) => {
            const unavailable = isUnavailable(time);
            const selected = state.time === time;
            return (
              <li key={time}>
                <button
                  type="button"
                  disabled={unavailable}
                  aria-pressed={selected}
                  onClick={() => selectTime(time)}
                  className={cn(
                    'h-10 w-full rounded-xl border text-sm font-semibold tabular-nums transition-colors duration-150',
                    focusRing,
                    selected && 'border-brand-600 bg-brand-600 text-white',
                    !selected && !unavailable && 'border-line bg-white text-ink hover:border-brand-400 hover:bg-brand-50',
                    unavailable && 'cursor-not-allowed border-transparent bg-canvas text-ink-muted/70 line-through'
                  )}>
                  
                  {time}
                  {unavailable && <span className="sr-only"> — {t('book.booked')}</span>}
                </button>
              </li>);

          })}
        </ul>
      </div>);

  };

  return (
    <div>
      <div className="grid gap-8 md:grid-cols-2">
        <div>
          <h3 className="mb-3 text-sm font-semibold text-ink">{t('book.pickDate')}</h3>
          <Calendar
            value={date}
            onSelect={selectDate}
            minDate={today}
            maxDate={maxDate}
            isDateDisabled={(d) => d.getDay() === 0}
            invalid={Boolean(errors.date)} />
          
          <p className="mt-3 text-xs text-ink-muted">{t('book.sundayClosed')}</p>
        </div>

        <div>
          {!date || !slots ?
          <div className="flex h-full min-h-[240px] flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-canvas p-6 text-center">
              <CalendarDaysIcon className="h-6 w-6 text-ink-muted" aria-hidden="true" />
              <p className="mt-3 text-sm text-ink-soft">{t('book.pickDateFirst')}</p>
            </div> :

          <div className="space-y-6" aria-live="polite">
              <p className="text-sm font-semibold capitalize text-ink">{formatLongDate(date, lang)}</p>
              {allTaken ?
            <p className="rounded-2xl bg-warning-50 p-4 text-sm text-warning-700">{t('book.noSlots')}</p> :

            <>
                  {renderGroup('book.morning', slots.morning)}
                  {renderGroup('book.afternoon', slots.afternoon)}
                  <ul className="flex flex-wrap gap-4 text-xs text-ink-muted">
                    <li className="flex items-center gap-1.5">
                      <span className="h-3 w-3 rounded border border-line bg-white" aria-hidden="true" />
                      {t('book.legendAvailable')}
                    </li>
                    <li className="flex items-center gap-1.5">
                      <span className="h-3 w-3 rounded bg-brand-600" aria-hidden="true" />
                      {t('book.legendSelected')}
                    </li>
                    <li className="flex items-center gap-1.5">
                      <span className="h-3 w-3 rounded bg-canvas ring-1 ring-line" aria-hidden="true" />
                      {t('book.legendBooked')}
                    </li>
                  </ul>
                </>
            }
            </div>
          }
        </div>
      </div>
      <FieldError id="datetime-error" message={error} />
    </div>);

}