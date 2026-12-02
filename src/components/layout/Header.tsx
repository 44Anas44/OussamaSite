import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { CalendarPlusIcon, MenuIcon, ShoppingBagIcon, XIcon } from 'lucide-react';
import { useCart } from '../../contexts/CartContext';
import { useLanguage } from '../../contexts/LanguageContext';
import type { TranslationKey } from '../../data/translations';
import { btn, cn, focusRing } from '../../utils/styles';
import { LanguageSwitcher } from './LanguageSwitcher';
import { Logo } from './Logo';

interface NavItem {
  to: string;
  key: TranslationKey;
  end?: boolean;
}

const navItems: NavItem[] = [
{ to: '/', key: 'nav.home', end: true },
{ to: '/services', key: 'nav.services' },
{ to: '/products', key: 'nav.products' },
{ to: '/locations', key: 'nav.locations' }];


const mobileNavItems: NavItem[] = [...navItems, { to: '/book', key: 'nav.book' }];

export function Header() {
  const { t } = useLanguage();
  const { count } = useCart();
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => setOpen(false), [location.pathname]);

  return (
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-4">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-4 rounded-full border border-ink/10 bg-white/80 pl-4 pr-2 shadow-soft backdrop-blur-xl lg:h-16 lg:pl-5">
        <Link to="/" aria-label={t('a11y.homeLink')} className={cn('rounded-full', focusRing)}>
          <Logo />
        </Link>

        <nav aria-label={t('header.mainNav')} className="ml-6 hidden lg:block">
          <ul className="flex items-center gap-1">
            {navItems.map((item) =>
            <li key={item.to}>
                <NavLink
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                cn(
                  'rounded-full px-3.5 py-2 text-sm font-medium transition-colors duration-150',
                  focusRing,
                  isActive ? 'bg-ink text-white' : 'text-ink-soft hover:bg-ink/5 hover:text-ink'
                )
                }>
                
                  {t(item.key)}
                </NavLink>
              </li>
            )}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <div className="hidden sm:block">
            <LanguageSwitcher />
          </div>
          <Link
            to="/cart"
            aria-label={t('header.cartLabel', { count })}
            className={cn(
              'relative grid h-10 w-10 place-items-center rounded-full text-ink transition-colors duration-150 hover:bg-ink/5',
              focusRing
            )}>
            
            <ShoppingBagIcon className="h-5 w-5" aria-hidden="true" />
            {count > 0 &&
            <span
              aria-hidden="true"
              className="absolute -right-0.5 -top-0.5 grid h-5 min-w-[1.25rem] place-items-center rounded-full bg-signal px-1 text-[11px] font-bold text-pumpkin-900 ring-2 ring-white">
              
                {count > 99 ? '99+' : count}
              </span>
            }
          </Link>
          <Link to="/book" className={cn(btn('primary', 'md'), 'hidden md:inline-flex')}>
            <CalendarPlusIcon className="h-4 w-4" aria-hidden="true" />
            {t('cta.book')}
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? t('header.closeMenu') : t('header.openMenu')}
            className={cn(
              'grid h-10 w-10 place-items-center rounded-full text-ink transition-colors duration-150 hover:bg-ink/5 lg:hidden',
              focusRing
            )}>
            
            {open ? <XIcon className="h-5 w-5" aria-hidden="true" /> : <MenuIcon className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open &&
        <motion.div
          id="mobile-nav"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
          className="mx-auto mt-2 max-w-7xl overflow-hidden rounded-3xl border border-ink/10 bg-white shadow-lift lg:hidden">
          
            <nav aria-label={t('header.mobileNav')} className="p-3">
              <ul className="space-y-1">
                {mobileNavItems.map((item) =>
              <li key={item.to}>
                    <NavLink
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                  cn(
                    'block rounded-2xl px-4 py-3 text-xl font-semibold tracking-[-0.03em] transition-colors duration-150',
                    focusRing,
                    isActive ? 'bg-ink text-white' : 'text-ink hover:bg-ink/5'
                  )
                  }>
                  
                      {t(item.key)}
                    </NavLink>
                  </li>
              )}
              </ul>
              <div className="mt-3 flex items-center justify-between gap-3 border-t border-ink/10 px-1 pt-3">
                <LanguageSwitcher />
                <Link to="/book" className={btn('primary', 'md')}>
                  <CalendarPlusIcon className="h-4 w-4" aria-hidden="true" />
                  {t('cta.book')}
                </Link>
              </div>
            </nav>
          </motion.div>
        }
      </AnimatePresence>
    </header>);

}