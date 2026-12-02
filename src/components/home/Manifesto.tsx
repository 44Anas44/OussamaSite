import { useLanguage } from '../../contexts/LanguageContext';
import { useSiteContent } from '../../contexts/SiteContentContext';
import { container } from '../../utils/styles';
import { ScrubText } from '../ui/ScrubText';

export function Manifesto() {
  const { lang } = useLanguage();
  const { content } = useSiteContent();
  const copy = content.homeCopy[lang === 'fr' ? 'fr' : 'en'];
  return (
    <section className="bg-paper py-24 md:py-36" aria-label={copy.manifestoEyebrow}>
      <div className={container}>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-700">{copy.manifestoEyebrow}</p>
        <ScrubText
          text={copy.manifesto}
          className="mt-6 max-w-5xl font-display text-[clamp(2rem,4.6vw,4rem)] leading-[1.08] tracking-[-0.01em] text-ink" />
        
      </div>
    </section>);

}