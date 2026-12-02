import { CircleCheckIcon, UsersIcon } from 'lucide-react';
import { useSiteContent } from '../../contexts/SiteContentContext';
import { useLanguage } from '../../contexts/LanguageContext';
import type { BookingController } from '../../hooks/useBookingForm';
import { formatPrice } from '../../utils/format';
import { cn } from '../../utils/styles';
import { ServiceIcon } from '../ui/ServiceIcon';
import { FieldError } from './FieldError';

const cardBase =
'relative flex cursor-pointer gap-4 rounded-2xl border-2 p-4 transition-colors duration-150 focus-within:ring-2 focus-within:ring-brand-500 focus-within:ring-offset-2';

function initials(name: string): string {
  return name.
  replace('Dr. ', '').
  split(' ').
  map((p) => p[0]).
  slice(0, 2).
  join('');
}

export function StepService({ booking }: {booking: BookingController;}) {
  const { t, lang } = useLanguage();
  const { content } = useSiteContent();
  const { services } = content;
  const { state, errors, location, availableDoctors, selectService, selectDoctor } = booking;
  const error = errors.service ? t(errors.service) : undefined;

  return (
    <div className="space-y-10">
      <fieldset aria-describedby={error ? 'service-error' : undefined}>
        <legend className="text-sm font-semibold text-ink">{t('book.serviceTitle')}</legend>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {services.map((s, i) => {
            const offered = location ? location.serviceIds.includes(s.id) : true;
            const selected = state.serviceId === s.id;
            return (
              <label
                key={s.id}
                className={cn(
                  cardBase,
                  selected ? 'border-brand-600 bg-brand-50' : 'border-line bg-white',
                  offered && !selected && 'hover:border-brand-300',
                  !offered && 'cursor-not-allowed opacity-55'
                )}>
                
                <input
                  type="radio"
                  name="service"
                  value={s.id}
                  checked={selected}
                  disabled={!offered}
                  onChange={() => selectService(s.id)}
                  aria-invalid={Boolean(error) && i === 0}
                  className="sr-only" />
                
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white text-brand-700 ring-1 ring-line">
                  <ServiceIcon icon={s.icon} className="h-5 w-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-start justify-between gap-2">
                    <span className="font-semibold text-ink">{s.name}</span>
                    {selected && <CircleCheckIcon className="h-5 w-5 shrink-0 text-brand-600" aria-hidden="true" />}
                  </span>
                  <span className="mt-1 block text-sm text-ink-soft">
                    {t('services.minutes', { count: s.durationMin })} ·{' '}
                    {s.priceFrom ? t('services.from', { price: formatPrice(s.price, lang) }) : formatPrice(s.price, lang)}
                  </span>
                  {!offered && <span className="mt-1 block text-xs font-medium text-ink-muted">{t('book.notOffered')}</span>}
                </span>
              </label>);

          })}
        </div>
        <FieldError id="service-error" message={error} />
      </fieldset>

      {state.serviceId &&
      <fieldset>
          <legend className="flex items-baseline gap-2 text-sm font-semibold text-ink">
            {t('book.doctorTitle')}
            <span className="text-xs font-normal text-ink-muted">{t('book.f.optional')}</span>
          </legend>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <label
            className={cn(
              cardBase,
              'items-center',
              state.doctorId === null ? 'border-brand-600 bg-brand-50' : 'border-line bg-white hover:border-brand-300'
            )}>
            
              <input type="radio" name="doctor" checked={state.doctorId === null} onChange={() => selectDoctor(null)} className="sr-only" />
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white text-brand-700 ring-1 ring-line">
                <UsersIcon className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block font-semibold text-ink">{t('book.noPreference')}</span>
                <span className="block text-sm text-ink-soft">{t('book.noPreferenceText')}</span>
              </span>
            </label>
            {availableDoctors.map((d) =>
          <label
            key={d.id}
            className={cn(
              cardBase,
              'items-center',
              state.doctorId === d.id ? 'border-brand-600 bg-brand-50' : 'border-line bg-white hover:border-brand-300'
            )}>
            
                <input type="radio" name="doctor" checked={state.doctorId === d.id} onChange={() => selectDoctor(d.id)} className="sr-only" />
                {d.image ? (
                  <img src={d.image} alt="" loading="lazy" className="h-10 w-10 shrink-0 rounded-full object-cover" />
                ) : (
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-canvas text-xs font-semibold text-ink-soft" aria-hidden="true">
                    {initials(d.name)}
                  </span>
                )}
                <span className="min-w-0">
                  <span className="block font-semibold text-ink">{d.name}</span>
                  <span className="block text-sm text-ink-soft">
                    {d.title} · {d.languages.join(', ')}
                  </span>
                </span>
              </label>
          )}
          </div>
        </fieldset>
      }
    </div>);

}