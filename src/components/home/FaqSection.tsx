import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDownIcon } from 'lucide-react';
import { useSiteContent } from '../../contexts/SiteContentContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { btn, cn, container, focusRing } from '../../utils/styles';
import { AnimatedHeading } from '../ui/AnimatedHeading';

export function FaqSection() {
  const { t } = useLanguage();
  const { content } = useSiteContent();
  const { faqs } = content;
  const [openId, setOpenId] = useState<string | null>(faqs[0]?.id ?? null);

  return (
    <section className="bg-paper py-20 md:py-28" aria-labelledby="faq-title">
      <div className={cn(container, 'grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16')}>
        <div>
          <AnimatedHeading
            as="h2"
            id="faq-title"
            text={t('faq.title')}
            className="text-4xl leading-[1.02] tracking-tight text-ink sm:text-5xl lg:text-[3.5rem]" />
          
          <p className="mt-4 text-ink-soft">{t('faq.subtitle')}</p>
          <Link to="/locations" className={cn(btn('secondary', 'md'), 'mt-6')}>
            {t('faq.contact')}
          </Link>
        </div>
        <ul className="divide-y divide-ink/15 border-y border-ink/15">
          {faqs.map((faq) => {
            const open = openId === faq.id;
            return (
              <li key={faq.id}>
                <h3>
                  <button
                    type="button"
                    id={`faq-btn-${faq.id}`}
                    aria-expanded={open}
                    aria-controls={`faq-panel-${faq.id}`}
                    onClick={() => setOpenId(open ? null : faq.id)}
                    className={cn(
                      'flex w-full items-center justify-between gap-6 rounded-lg py-5 text-left font-display text-2xl text-ink',
                      focusRing
                    )}>
                    
                    {faq.question}
                    <ChevronDownIcon
                      aria-hidden="true"
                      className={cn(
                        'h-5 w-5 shrink-0 text-ink-muted transition-transform duration-200 ease-out',
                        open && 'rotate-180'
                      )} />
                    
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {open &&
                  <motion.div
                    id={`faq-panel-${faq.id}`}
                    role="region"
                    aria-labelledby={`faq-btn-${faq.id}`}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
                    className="overflow-hidden">
                    
                      <p className="pb-5 pr-10 leading-relaxed text-ink-soft">{faq.answer}</p>
                    </motion.div>
                  }
                </AnimatePresence>
              </li>);

          })}
        </ul>
      </div>
    </section>);

}