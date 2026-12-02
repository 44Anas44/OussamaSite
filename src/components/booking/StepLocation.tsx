import { CircleCheckIcon, ClockIcon, MapPinIcon } from 'lucide-react';
import { useSiteContent } from '../../contexts/SiteContentContext';
import { useLanguage } from '../../contexts/LanguageContext';
import type { BookingController } from '../../hooks/useBookingForm';
import { cn } from '../../utils/styles';
import { FieldError } from './FieldError';

export function StepLocation({ booking }: {booking: BookingController;}) {
  const { t } = useLanguage();
  const { content } = useSiteContent();
  const { locations } = content;
  const { state, errors, selectLocation } = booking;
  const error = errors.location ? t(errors.location) : undefined;

  return (
    <fieldset aria-describedby={error ? 'location-error' : undefined}>
      <legend className="sr-only">{t('book.step.location')}</legend>
      <div className="grid gap-3 md:grid-cols-3">
        {locations.map((loc, i) => {
          const selected = state.locationId === loc.id;
          return (
            <label
              key={loc.id}
              className={cn(
                'relative flex cursor-pointer flex-col rounded-2xl border-2 p-5 transition-colors duration-150 focus-within:ring-2 focus-within:ring-brand-500 focus-within:ring-offset-2',
                selected ? 'border-brand-600 bg-brand-50' : 'border-line bg-white hover:border-brand-300',
                error && !selected && 'border-danger-600/50'
              )}>
              
              <input
                type="radio"
                name="location"
                value={loc.id}
                checked={selected}
                onChange={() => selectLocation(loc.id)}
                aria-invalid={Boolean(error) && i === 0}
                className="sr-only" />
              
              <span className="flex items-start justify-between gap-3">
                <span className="text-xs font-semibold text-brand-700">{loc.label}</span>
                <CircleCheckIcon
                  aria-hidden="true"
                  className={cn('h-5 w-5 transition-opacity duration-150', selected ? 'text-brand-600 opacity-100' : 'opacity-0')} />
                
              </span>
              <span className="mt-1 text-base font-semibold text-ink">{loc.name}</span>
              <span className="mt-3 flex gap-2 text-sm text-ink-soft">
                <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
                <span>
                  {loc.address}, {loc.city}
                </span>
              </span>
              <span className="mt-2 flex gap-2 text-sm text-ink-soft">
                <ClockIcon className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
                <span>
                  {loc.hours[0] ? `${loc.hours[0].days} · ${loc.hours[0].hours}` : loc.city}
                </span>
              </span>
            </label>);

        })}
      </div>
      <FieldError id="location-error" message={error} />
    </fieldset>);

}