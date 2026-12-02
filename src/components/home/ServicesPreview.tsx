import { Link } from 'react-router-dom';
import { ArrowRightIcon, ArrowUpRightIcon } from 'lucide-react';
import { useSiteContent } from '../../contexts/SiteContentContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { formatPrice } from '../../utils/format';
import { btn, cn, container, focusRing } from '../../utils/styles';
import { Reveal } from '../ui/Reveal';
import { SectionHeader } from '../ui/SectionHeader';

/** Editorial index of services: numbered rows that invert on hover/focus. */
export function ServicesPreview() {
  const { t, lang } = useLanguage();
  const { content } = useSiteContent();
  const { services } = content;
  return (
    <section className="bg-paper pb-20 md:pb-28" aria-labelledby="services-preview-title">
      <div className={container}>
        <SectionHeader
          id="services-preview-title"
          title={t('services.previewTitle')}
          subtitle={t('services.previewSubtitle')}
          action={
          <Link to="/services" className={btn('secondary', 'md')}>
              {t('services.viewAll')}
              <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
            </Link>
          } />
        
        <Reveal as="ul" stagger className="mt-14 border-t border-ink/15">
          {services.map((service, i) =>
          <li key={service.id} className="border-b border-ink/15">
              <Link
              to={`/services#${service.id}`}
              className={cn(
                'group grid items-center gap-x-8 gap-y-2 px-2 py-7 transition-colors duration-300 ease-out hover:bg-ink hover:text-white focus-visible:bg-ink focus-visible:text-white md:grid-cols-[3.5rem_1.1fr_1.5fr_auto] md:px-6 md:py-9',
                focusRing,
                'focus-visible:ring-inset focus-visible:ring-signal'
              )}>
              
                <span className="font-display text-2xl text-ink-muted transition-colors duration-300 group-hover:text-signal group-focus-visible:text-signal">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="font-display text-3xl leading-tight md:text-4xl">{service.name}</span>
                <span className="max-w-md text-sm leading-relaxed text-ink-soft transition-colors duration-300 group-hover:text-white/75 group-focus-visible:text-white/75 md:text-base">
                  {service.summary}
                </span>
                <span className="mt-3 flex items-center justify-between gap-6 text-sm md:mt-0 md:justify-end">
                  <span className="text-ink-soft transition-colors duration-300 group-hover:text-white/75 group-focus-visible:text-white/75">
                    <span className="font-semibold text-inherit">
                      {service.priceFrom ?
                    t('services.from', { price: formatPrice(service.price, lang) }) :
                    formatPrice(service.price, lang)}
                    </span>
                    <span aria-hidden="true"> · </span>
                    {t('services.minutes', { count: service.durationMin })}
                  </span>
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-current/30 transition-[transform,background-color,color] duration-300 ease-out group-hover:rotate-45 group-hover:border-signal group-hover:bg-signal group-hover:text-pumpkin-900 group-focus-visible:rotate-45 group-focus-visible:bg-signal group-focus-visible:text-pumpkin-900">
                    <ArrowUpRightIcon className="h-5 w-5" aria-hidden="true" />
                  </span>
                </span>
              </Link>
            </li>
          )}
        </Reveal>
      </div>
    </section>);

}