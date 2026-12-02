import React from 'react';
import { Link } from 'react-router-dom';
import { ClockIcon, MapPinIcon, PhoneIcon } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import type { ClinicLocation } from '../../types/clinic';
import { btn, cn, focusRing } from '../../utils/styles';

export function LocationSummaryCard({ location }: {location: ClinicLocation;}) {
  const { t } = useLanguage();
  return (
    <article className="flex h-full flex-col rounded-2xl border border-line bg-white p-6 shadow-soft">
      <p className="text-xs font-semibold text-brand-700">{location.label}</p>
      <h3 className="mt-1 text-xl font-semibold text-ink">{location.name}</h3>

      <ul className="mt-5 space-y-3 text-sm text-ink-soft">
        <li className="flex gap-3">
          <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
          <span>
            {location.address}, {location.city}
          </span>
        </li>
        <li className="flex gap-3">
          <PhoneIcon className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
          <a
            href={`tel:${location.phone.replace(/\s/g, '')}`}
            className={cn('rounded font-medium text-ink hover:text-brand-700', focusRing)}>
            
            {location.phone}
          </a>
        </li>
        <li className="flex gap-3">
          <ClockIcon className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
          <dl className="grid flex-1 grid-cols-[auto_1fr] gap-x-4 gap-y-1">
            {location.hours.map((h) =>
            <React.Fragment key={h.days}>
                <dt>{h.days}</dt>
                <dd className={cn('text-right tabular-nums', h.hours === 'Closed' ? 'text-ink-muted' : 'text-ink')}>
                  {h.hours === 'Closed' ? t('locations.closed') : h.hours}
                </dd>
              </React.Fragment>
            )}
          </dl>
        </li>
      </ul>

      <div className="mt-auto pt-6">
        <Link to={`/book?location=${location.id}`} className={cn(btn('primary', 'md'), 'w-full')}>
          {t('cta.bookHere')}
        </Link>
      </div>
    </article>);

}