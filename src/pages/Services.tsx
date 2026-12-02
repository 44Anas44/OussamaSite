import { Link } from 'react-router-dom';
import { CalendarPlusIcon, CheckIcon } from 'lucide-react';
import { ServiceIcon } from '../components/ui/ServiceIcon';
import { useSiteContent } from '../contexts/SiteContentContext';
import { useLanguage } from '../contexts/LanguageContext';
import { formatPrice } from '../utils/format';
import { btn, cn, container } from '../utils/styles';

export function Services() {
  const { t, lang } = useLanguage();
  const { content } = useSiteContent();
  const { locations, services } = content;

  return (
    <div className="bg-white">
      <section className="border-b border-line bg-canvas">
        <div className={cn(container, 'py-12 md:py-16')}>
          <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-[2.75rem] sm:leading-tight">
            {t('services.title')}
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink-soft">{t('services.subtitle')}</p>
        </div>
      </section>

      <div className={cn(container, 'py-6 md:py-10')}>
        <ul className="divide-y divide-line">
          {services.map((service) => {
            const availableAt = locations.filter((l) => l.serviceIds.includes(service.id));
            return (
              <li
                key={service.id}
                id={service.id}
                className="grid scroll-mt-24 gap-6 py-10 md:grid-cols-[auto_1fr] lg:grid-cols-[auto_1fr_220px] lg:gap-10">
                
                <span className="grid h-14 w-14 place-items-center rounded-2xl bg-brand-50 text-brand-700">
                  <ServiceIcon icon={service.icon} className="h-7 w-7" />
                </span>

                <div>
                  <h2 className="text-2xl font-semibold tracking-tight text-ink">{service.name}</h2>
                  <p className="mt-3 max-w-2xl leading-relaxed text-ink-soft">{service.description}</p>
                  <h3 className="mt-6 text-sm font-semibold text-ink">{t('services.includes')}</h3>
                  <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                    {service.includes.map((item) =>
                    <li key={item} className="flex items-start gap-2 text-sm text-ink-soft">
                        <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
                        {item}
                      </li>
                    )}
                  </ul>
                  <p className="mt-6 text-sm text-ink-soft">
                    <span className="font-semibold text-ink">{t('services.availableAt')}:</span>{' '}
                    {availableAt.map((l) => l.name).join(' · ')}
                  </p>
                </div>

                <div className="flex flex-col gap-5 rounded-2xl bg-canvas p-5 md:col-start-2 lg:col-start-auto lg:self-start">
                  <dl className="grid grid-cols-2 gap-4">
                    <div>
                      <dt className="text-xs text-ink-muted">{t('services.price')}</dt>
                      <dd className="mt-1 text-lg font-bold text-ink">
                        {service.priceFrom ?
                        t('services.from', { price: formatPrice(service.price, lang) }) :
                        formatPrice(service.price, lang)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-ink-muted">{t('services.duration')}</dt>
                      <dd className="mt-1 text-lg font-bold text-ink">
                        {t('services.minutes', { count: service.durationMin })}
                      </dd>
                    </div>
                  </dl>
                  <Link to={`/book?service=${service.id}`} className={cn(btn('primary', 'md'), 'w-full')}>
                    <CalendarPlusIcon className="h-4 w-4" aria-hidden="true" />
                    {t('services.bookThis')}
                  </Link>
                </div>
              </li>);

          })}
        </ul>
      </div>
    </div>);

}