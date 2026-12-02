import { Link } from 'react-router-dom';
import { CalendarPlusIcon, ShoppingBagIcon } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { useSiteContent } from '../../contexts/SiteContentContext';
import { btn, container } from '../../utils/styles';
import { AnimatedHeading } from '../ui/AnimatedHeading';
import { Reveal } from '../ui/Reveal';

export function FinalCta() {
  const { t, lang } = useLanguage();
  const { content } = useSiteContent();
  const copy = content.homeCopy[lang === 'fr' ? 'fr' : 'en'];
  return (
    <section className="bg-ink py-24 text-white md:py-36" aria-labelledby="final-cta-title">
      <div className={`${container} text-center`}>
        <AnimatedHeading
          as="h2"
          id="final-cta-title"
          text={copy.ctaTitle}
          className="mx-auto max-w-4xl text-[clamp(2.6rem,6.4vw,5.5rem)] leading-[0.98] tracking-[-0.02em]" />
        
        <Reveal>
          <p className="mx-auto mt-6 max-w-lg text-lg text-white/70">{copy.ctaSubtitle}</p>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link to="/book" className={btn('signal', 'lg')}>
              <CalendarPlusIcon className="h-5 w-5" aria-hidden="true" />
              {t('hero.ctaBook')}
            </Link>
            <Link to="/products" className={btn('outlineDark', 'lg')}>
              <ShoppingBagIcon className="h-5 w-5" aria-hidden="true" />
              {t('hero.ctaProducts')}
            </Link>
          </div>
        </Reveal>
      </div>
    </section>);

}