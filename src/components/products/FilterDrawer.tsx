import React, { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { XIcon } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { btn, cn, focusRing } from '../../utils/styles';

interface FilterDrawerProps {
  open: boolean;
  onClose: () => void;
  onReset: () => void;
  resultCount: number;
  children: React.ReactNode;
}

export function FilterDrawer({ open, onClose, onReset, resultCount, children }: FilterDrawerProps) {
  const { t } = useLanguage();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return undefined;
    const previous = document.activeElement as HTMLElement | null;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    const timer = window.setTimeout(() => panelRef.current?.focus(), 20);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
      window.clearTimeout(timer);
      previous?.focus();
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open &&
      <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-labelledby="filter-drawer-title">
          <motion.div
          className="absolute inset-0 bg-ink/40"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          onClick={onClose} />
        
          <motion.div
          ref={panelRef}
          tabIndex={-1}
          initial={{ x: '-100%' }}
          animate={{ x: 0 }}
          exit={{ x: '-100%' }}
          transition={{ duration: 0.28, ease: [0.32, 0.72, 0, 1] }}
          className="absolute inset-y-0 left-0 flex w-full max-w-sm flex-col bg-white shadow-lift focus:outline-none">
          
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <h2 id="filter-drawer-title" className="text-base font-semibold text-ink">
                {t('filters.title')}
              </h2>
              <button
              type="button"
              onClick={onClose}
              aria-label={t('filters.close')}
              className={cn('grid h-9 w-9 place-items-center rounded-full hover:bg-canvas', focusRing)}>
              
                <XIcon className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-6">{children}</div>
            <div className="flex gap-3 border-t border-line px-5 py-4">
              <button type="button" onClick={onReset} className={cn(btn('secondary', 'md'), 'flex-1')}>
                {t('filters.clear')}
              </button>
              <button type="button" onClick={onClose} className={cn(btn('primary', 'md'), 'flex-[1.4]')}>
                {t('filters.show', { count: resultCount })}
              </button>
            </div>
          </motion.div>
        </div>
      }
    </AnimatePresence>);

}