import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { translations } from '../data/translations';
import type { TranslationKey } from '../data/translations';
import type { Language } from '../types/i18n';
import { useSiteContent } from './SiteContentContext';

type Vars = Record<string, string | number>;

interface LanguageContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  t: (key: TranslationKey, vars?: Vars) => string;
}

const STORAGE_KEY = 'lumen-lang';
const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: {children: React.ReactNode;}) {
  const { content } = useSiteContent();
  const brand = content.clinic.name;
  const [lang, setLang] = useState<Language>(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) === 'fr' ? 'fr' : 'en';
    } catch {
      return 'en';
    }
  });

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {

      /* storage unavailable */}
  }, [lang]);

  const t = useCallback(
    (key: TranslationKey, vars?: Vars) => {
      let text: string = translations[lang][key] ?? translations.en[key] ?? key;
      if (vars) {
        Object.entries(vars).forEach(([k, v]) => {
          text = text.split(`{${k}}`).join(String(v));
        });
      }
      if (brand && brand !== 'Lumen Health') {
        text = text.split('Lumen Health').join(brand);
      }
      return text;
    },
    [lang, brand]
  );

  const value = useMemo(() => ({ lang, setLang, t }), [lang, t]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}