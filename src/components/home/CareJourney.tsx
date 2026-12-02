import { useLanguage } from '../../contexts/LanguageContext';
import { useSiteContent } from '../../contexts/SiteContentContext';
import { container } from '../../utils/styles';
import { Reveal } from '../ui/Reveal';
import { SectionHeader } from '../ui/SectionHeader';

/** Replaces the former testimonials block: an honest, process-based section (no invented customer quotes). */
export function CareJourney() {
  const { lang } = useLanguage();
  const { content } = useSiteContent();
  const copy = content.homeCopy[lang === 'fr' ? 'fr' : 'en'];
  return (
    <section className="bg-white py-20 md:py-28" aria-labelledby="journey-title">
      <div className={container}>
        <SectionHeader id="journey-title" title={copy.journeyTitle} subtitle={copy.journeySubtitle} />
        <Reveal as="ol" stagger className="mt-14 grid gap-10 md:grid-cols-3 md:gap-8">
          {copy.steps.map((step, i) =>
          <li key={step.title} className="border-t border-ink/15 pt-6">
              <span className="font-display text-7xl leading-none text-brand-600" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
              <h3 className="mt-6 font-display text-3xl leading-tight text-ink">{step.title}</h3>
              <p className="mt-3 max-w-sm leading-relaxed text-ink-soft">{step.text}</p>
            </li>
          )}
        </Reveal>
      </div>
    </section>);

}