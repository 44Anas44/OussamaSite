import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Toaster } from 'sonner';
import { useLanguage } from '../../contexts/LanguageContext';
import { getLenis, ScrollTrigger } from '../../lib/motion';
import { Footer } from './Footer';
import { Header } from './Header';
import { SmoothScroll } from './SmoothScroll';

export function Layout() {
  const { t } = useLanguage();
  const { pathname, hash } = useLocation();

  useEffect(() => {
    const lenis = getLenis();
    const target = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
    if (target) {
      if (lenis) lenis.scrollTo(target, { offset: -88, immediate: true });else
      target.scrollIntoView({ block: 'start' });
    } else if (lenis) {
      lenis.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
    const id = window.requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => window.cancelAnimationFrame(id);
  }, [pathname, hash]);

  return (
    <div className="flex min-h-screen w-full flex-col bg-paper font-sans text-ink">
      <SmoothScroll />
      <a
        href="#main"
        className="sr-only z-50 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        
        {t('a11y.skip')}
      </a>
      <Header />
      <main id="main" className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <Toaster position="bottom-right" toastOptions={{ className: 'font-sans' }} />
    </div>);

}