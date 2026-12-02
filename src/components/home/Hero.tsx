import { useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRightIcon, CalendarCheckIcon, CalendarPlusIcon, PlusIcon, ShoppingBagIcon } from 'lucide-react';
import { useSiteContent } from '../../contexts/SiteContentContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { gsap, prefersReducedMotion } from '../../lib/motion';
import { btn, cn, container, focusRing } from '../../utils/styles';
import { AnimatedHeading } from '../ui/AnimatedHeading';

export function Hero() {
  const { t, lang } = useLanguage();
  const { content } = useSiteContent();
  const { clinic, locations, services } = content;
  const copy = content.homeCopy[lang === 'fr' ? 'fr' : 'en'];
  const root = useRef<HTMLElement>(null);
  const tilt = useRef<HTMLDivElement>(null);
  const [imageFailed, setImageFailed] = useState(false);
  const primaryLocation = locations[0]?.id;
  const primaryService = services[0]?.id;
  const bookingHref = `/book${primaryLocation ? `?location=${primaryLocation}` : ''}${
    primaryService ? `${primaryLocation ? '&' : '?'}service=${primaryService}` : ''
  }`;

  const stats = clinic.stats.map((stat) => ({
    value: stat.value,
    label: lang === 'fr' ? stat.labelFr || stat.labelEn : stat.labelEn
  }));


  useLayoutEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      // Intro choreography — nav, message and CTAs stay usable throughout (nothing is blocked or delayed past ~1.4s)
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.from('[data-hero-eyebrow]', { y: 14, opacity: 0, duration: 0.6, clearProps: 'transform,opacity' }, 0.05).
      fromTo(
        '[data-hero-media]',
        { clipPath: 'inset(100% 0% 0% 0%)' },
        { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: 'expo.out', clearProps: 'clipPath' },
        0.1
      ).
      from('[data-hero-img]', { scale: 1.25, duration: 1.7, ease: 'expo.out' }, 0.1).
      from(
        '[data-hero-fade]',
        { y: 24, opacity: 0, duration: 0.8, stagger: 0.1, clearProps: 'transform,opacity' },
        0.6
      ).
      from('[data-hero-card]', { y: 28, opacity: 0, duration: 0.8, clearProps: 'transform,opacity' }, 1.0);

      // Scrubbed parallax on the image (y only — intro owns scale, pointer owns the wrapper)
      gsap.fromTo(
        '[data-hero-img]',
        { yPercent: -3 },
        {
          yPercent: 3,
          ease: 'none',
          scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true }
        }
      );
    }, el);

    // Additive pointer response (fine pointers only). Reset on leave, blur and tab hide.
    const target = tilt.current;
    let cleanupPointer: (() => void) | undefined;
    if (target && window.matchMedia('(pointer: fine)').matches) {
      const xTo = gsap.quickTo(target, 'x', { duration: 0.9, ease: 'power3' });
      const yTo = gsap.quickTo(target, 'y', { duration: 0.9, ease: 'power3' });
      const onMove = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - 0.5;
        const ny = (e.clientY - r.top) / r.height - 0.5;
        xTo(nx * -18);
        yTo(ny * -12);
      };
      const reset = () => {
        xTo(0);
        yTo(0);
      };
      const onVisibility = () => {
        if (document.hidden) reset();
      };
      el.addEventListener('pointermove', onMove);
      el.addEventListener('pointerleave', reset);
      window.addEventListener('blur', reset);
      document.addEventListener('visibilitychange', onVisibility);
      cleanupPointer = () => {
        el.removeEventListener('pointermove', onMove);
        el.removeEventListener('pointerleave', reset);
        window.removeEventListener('blur', reset);
        document.removeEventListener('visibilitychange', onVisibility);
      };
    }

    return () => {
      cleanupPointer?.();
      ctx.revert();
    };
  }, []);

  return (
    <section ref={root} className="relative overflow-hidden bg-ink text-white" aria-labelledby="hero-title">
      <div
        className={cn(
          container,
          'grid min-h-[calc(100svh-64px)] items-center gap-12 py-12 lg:min-h-[calc(100svh-72px)] lg:grid-cols-12 lg:gap-8 lg:py-16'
        )}>
        
        <div className="lg:col-span-7">
          <p
            data-hero-eyebrow
            className="inline-flex items-center gap-2.5 rounded-full border border-white/20 px-4 py-1.5 text-xs font-medium uppercase tracking-[0.16em] text-white/80">
            
            <span className="h-1.5 w-1.5 rounded-full bg-signal" aria-hidden="true" />
            {locations.length} {t('hero.stat.locations')}
          </p>

          <AnimatedHeading
            as="h1"
            id="hero-title"
            intro
            text={copy.heroTitle}
            className="mt-7 text-[clamp(2.9rem,7.4vw,6.5rem)] leading-[0.95] tracking-[-0.02em]" />
          

          <p data-hero-fade className="mt-7 max-w-xl text-lg leading-relaxed text-white/75">
            {copy.heroSubtitle}
          </p>
          <div data-hero-fade className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link to="/book" className={btn('signal', 'lg')}>
              <CalendarPlusIcon className="h-5 w-5" aria-hidden="true" />
              {t('hero.ctaBook')}
            </Link>
            <Link to="/products" className={btn('outlineDark', 'lg')}>
              <ShoppingBagIcon className="h-5 w-5" aria-hidden="true" />
              {t('hero.ctaProducts')}
            </Link>
          </div>

          <dl
            data-hero-fade
            className="mt-14 grid max-w-lg grid-cols-3 divide-x divide-white/15 border-t border-white/15 pt-8">
            
            {stats.map((s) =>
            <div key={s.label} className="flex flex-col-reverse gap-1 px-4 first:pl-0">
                <dt className="text-sm leading-snug text-white/65">{s.label}</dt>
                <dd className="font-display text-5xl leading-none text-white">{s.value}</dd>
              </div>
            )}
          </dl>
        </div>

        <div className="lg:col-span-5">
          <div ref={tilt} className="relative mx-auto w-full max-w-md will-change-transform lg:max-w-none">
            <div
              data-hero-media
              className="relative aspect-[4/5] overflow-hidden rounded-t-[999px] rounded-b-[2rem] bg-brand-800">
              
              {imageFailed ?
              <div className="absolute inset-0 grid place-items-center bg-brand-800 text-signal">
                  <PlusIcon className="h-16 w-16" strokeWidth={1.5} aria-hidden="true" />
                </div> :

              <img
                data-hero-img
                src={clinic.heroImage}
                alt={t('hero.imageAlt')}
                loading="eager"
                decoding="async"
                onError={() => setImageFailed(true)}
                className="absolute inset-x-0 -top-[8%] h-[116%] w-full object-cover" />

              }
            </div>
            <Link
              data-hero-card
              to={bookingHref}
              className={cn(
                'absolute -bottom-5 left-4 right-4 flex items-center gap-4 rounded-2xl bg-paper p-4 text-ink shadow-lift transition-transform duration-200 ease-out hover:-translate-y-0.5 sm:right-auto sm:max-w-xs lg:-left-10',
                focusRing,
                'focus-visible:ring-offset-ink'
              )}>
              
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-ink text-signal">
                <CalendarCheckIcon className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-xs font-medium text-ink-muted">{t('hero.nextAvailable')}</span>
                <span className="block text-sm font-semibold text-ink">{t('hero.nextSlot')}</span>
                <span className="block truncate text-xs text-ink-soft">{t('hero.nextDetail')}</span>
              </span>
              <ArrowRightIcon className="h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>);

}