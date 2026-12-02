import { useLanguage } from '../../contexts/LanguageContext';
import type { Language } from '../../types/i18n';
import { cn, focusRing } from '../../utils/styles';

const languages: Language[] = ['en', 'fr'];

export function LanguageSwitcher() {
  const { lang, setLang, t } = useLanguage();
  return (
    <div
      role="group"
      aria-label={t('header.language')}
      className="inline-flex rounded-full border border-line bg-white p-0.5 text-xs font-semibold">
      
      {languages.map((l) =>
      <button
        key={l}
        type="button"
        onClick={() => setLang(l)}
        aria-pressed={lang === l}
        className={cn(
          'rounded-full px-2.5 py-1 uppercase transition-colors duration-150',
          focusRing,
          lang === l ? 'bg-ink text-white' : 'text-ink-soft hover:text-ink'
        )}>
        
          {l}
        </button>
      )}
    </div>);

}