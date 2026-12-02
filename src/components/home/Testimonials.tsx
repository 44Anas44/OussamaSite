import { QuoteIcon } from 'lucide-react';
import { useSiteContent } from '../../contexts/SiteContentContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { container } from '../../utils/styles';
import { RatingStars } from '../ui/RatingStars';
import { SectionHeader } from '../ui/SectionHeader';

export function Testimonials() {
  const { t } = useLanguage();
  const { content } = useSiteContent();
  const [featured, ...others] = content.testimonials;

  if (!featured) return null;

  return (
    <section className="bg-canvas py-16 md:py-24" aria-labelledby="testimonials-title">
      <div className={container}>
        <SectionHeader id="testimonials-title" title={t('testimonials.title')} subtitle={t('testimonials.subtitle')} />
        <div className="mt-10 grid gap-5 lg:grid-cols-[1.4fr_1fr]">
          <figure className="flex flex-col rounded-3xl bg-brand-700 p-8 text-white md:p-10">
            <QuoteIcon className="h-8 w-8 text-brand-200" aria-hidden="true" />
            <blockquote className="mt-6 text-xl font-medium leading-relaxed md:text-2xl">“{featured.quote}”</blockquote>
            <figcaption className="mt-auto flex items-center justify-between gap-4 pt-8">
              <span>
                <span className="block font-semibold">{featured.name}</span>
                <span className="block text-sm text-brand-100">{featured.context}</span>
              </span>
            </figcaption>
          </figure>
          <div className="grid gap-5">
            {others.map((item) =>
            <figure key={item.name} className="flex flex-col rounded-3xl border border-line bg-white p-7">
                <RatingStars rating={item.rating} />
                <blockquote className="mt-4 leading-relaxed text-ink">“{item.quote}”</blockquote>
                <figcaption className="mt-auto pt-5">
                  <span className="block text-sm font-semibold text-ink">{item.name}</span>
                  <span className="block text-sm text-ink-muted">{item.context}</span>
                </figcaption>
              </figure>
            )}
          </div>
        </div>
      </div>
    </section>);

}