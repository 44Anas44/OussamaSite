import React from 'react';
import { Link } from 'react-router-dom';
import { CalendarPlusIcon, ClockIcon, ExternalLinkIcon, MailIcon, MapPinIcon, PhoneIcon, TrainFrontIcon } from 'lucide-react';
import { MapPlaceholder } from '../components/locations/MapPlaceholder';
import { useSiteContent } from '../contexts/SiteContentContext';
import { useLanguage } from '../contexts/LanguageContext';
import { btn, cn, container, focusRing } from '../utils/styles';

function initials(name: string): string {
  return name.
  replace('Dr. ', '').
  split(' ').
  map((p) => p[0]).
  slice(0, 2).
  join('');
}

export function Locations() {
  const { t } = useLanguage();
  const { content } = useSiteContent();
  const { doctors, locations, services } = content;

  return (
    <div className="bg-white">
      <section className="border-b border-line bg-canvas">
        <div className={cn(container, 'py-12 md:py-16')}>
          <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-[2.75rem] sm:leading-tight">
            {t('locations.title')}
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink-soft">{t('locations.subtitle')}</p>
          <nav aria-label={t('locations.jump')} className="mt-8">
            <ul className="flex flex-wrap gap-2">
              {locations.map((l) =>
              <li key={l.id}>
                  <a href={`#loc-${l.id}`} className={btn('secondary', 'sm')}>
                    <MapPinIcon className="h-4 w-4 text-brand-600" aria-hidden="true" />
                    {l.name}
                  </a>
                </li>
              )}
            </ul>
          </nav>
        </div>
      </section>

      <div className={container}>
        {locations.map((loc, index) => {
          const team = doctors.filter((d) => d.locationIds.includes(loc.id));
          const offered = services.filter((s) => loc.serviceIds.includes(s.id));
          const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${loc.address}, ${loc.city}`)}`;
          return (
            <section
              key={loc.id}
              id={`loc-${loc.id}`}
              aria-labelledby={`loc-title-${loc.id}`}
              className="grid scroll-mt-24 gap-8 border-b border-line py-14 last:border-b-0 lg:grid-cols-[1fr_1.15fr] lg:gap-14 lg:py-20">
              
              <div>
                {loc.image ? (
                  <img
                    src={loc.image}
                    alt={loc.name}
                    loading="lazy"
                    className="aspect-[4/3] w-full rounded-3xl object-cover"
                  />
                ) : (
                  <MapPlaceholder
                    label={t('locations.mapLabel', { name: loc.name })}
                    variant={index}
                    className="aspect-[4/3] w-full rounded-3xl" />
                )}
                
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className={cn('mt-4 inline-flex items-center gap-1.5 rounded text-sm font-semibold text-brand-700 hover:underline', focusRing)}>
                  
                  {t('locations.directions')}
                  <ExternalLinkIcon className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>

              <div>
                <p className="text-sm font-semibold text-brand-700">{loc.label}</p>
                <h2 id={`loc-title-${loc.id}`} className="mt-1 text-3xl font-bold tracking-tight text-ink">
                  {loc.name}
                </h2>

                <div className="mt-6 grid gap-8 sm:grid-cols-2">
                  <ul className="space-y-3 text-sm text-ink-soft">
                    <li className="flex gap-3">
                      <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
                      <span>
                        {loc.address}
                        <br />
                        {loc.city}
                      </span>
                    </li>
                    <li className="flex gap-3">
                      <PhoneIcon className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
                      <a href={`tel:${loc.phone.replace(/\s/g, '')}`} className={cn('rounded font-medium text-ink hover:text-brand-700', focusRing)}>
                        {loc.phone}
                      </a>
                    </li>
                    <li className="flex gap-3">
                      <MailIcon className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
                      <a href={`mailto:${loc.email}`} className={cn('break-all rounded font-medium text-ink hover:text-brand-700', focusRing)}>
                        {loc.email}
                      </a>
                    </li>
                    <li className="flex gap-3">
                      <TrainFrontIcon className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
                      <span>{loc.transit}</span>
                    </li>
                  </ul>

                  <div>
                    <h3 className="flex items-center gap-2 text-sm font-semibold text-ink">
                      <ClockIcon className="h-4 w-4 text-ink-muted" aria-hidden="true" />
                      {t('locations.hours')}
                    </h3>
                    <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1.5 text-sm">
                      {loc.hours.map((h) =>
                      <React.Fragment key={h.days}>
                          <dt className="text-ink-soft">{h.days}</dt>
                          <dd className={cn('text-right tabular-nums', h.hours === 'Closed' ? 'text-ink-muted' : 'font-medium text-ink')}>
                            {h.hours === 'Closed' ? t('locations.closed') : h.hours}
                          </dd>
                        </React.Fragment>
                      )}
                    </dl>
                  </div>
                </div>

                <div className="mt-8">
                  <h3 className="text-sm font-semibold text-ink">{t('locations.servicesAvailable')}</h3>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {offered.map((s) =>
                    <li key={s.id} className="rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-800">
                        {s.name}
                      </li>
                    )}
                  </ul>
                </div>

                <div className="mt-8">
                  <h3 className="text-sm font-semibold text-ink">{t('locations.team')}</h3>
                  <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                    {team.map((d) =>
                    <li key={d.id} className="flex items-center gap-3">
                        {d.image ? (
                          <img
                            src={d.image}
                            alt=""
                            loading="lazy"
                            className="h-10 w-10 shrink-0 rounded-full object-cover"
                          />
                        ) : (
                          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-canvas text-xs font-semibold text-ink-soft" aria-hidden="true">
                            {initials(d.name)}
                          </span>
                        )}
                        <span className="min-w-0 text-sm">
                          <span className="block truncate font-medium text-ink">{d.name}</span>
                          <span className="block truncate text-ink-muted">{d.title}</span>
                        </span>
                      </li>
                    )}
                  </ul>
                </div>

                <div className="mt-10 flex flex-col gap-3 sm:flex-row">
                  <Link to={`/book?location=${loc.id}`} className={btn('primary', 'lg')}>
                    <CalendarPlusIcon className="h-5 w-5" aria-hidden="true" />
                    {t('cta.bookHere')}
                  </Link>
                  <a href={`tel:${loc.phone.replace(/\s/g, '')}`} className={btn('secondary', 'lg')}>
                    <PhoneIcon className="h-5 w-5" aria-hidden="true" />
                    {t('locations.call')}
                  </a>
                </div>
              </div>
            </section>);

        })}
      </div>
    </div>);

}