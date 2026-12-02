import { useEffect, useRef } from 'react';
import { PlusIcon } from 'lucide-react';
import { useSiteContent } from '../../contexts/SiteContentContext';

/** Decorative ticker of the clinic's services. Hidden from assistive tech (the full list lives in the Services section). */
export function ServiceMarquee() {
  const { content } = useSiteContent();
  const services = content.services;
  const ref = useRef<HTMLDivElement>(null);

  // Never animate while offscreen
  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(([entry]) => {
      el.setAttribute('data-paused', String(!entry.isIntersecting));
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const row = (key: string) =>
  <ul key={key} className="flex shrink-0 items-center gap-8 pr-8">
      {services.map((s) =>
    <li key={s.id} className="flex items-center gap-8 whitespace-nowrap font-display text-3xl leading-none">
          {s.name}
          <PlusIcon className="h-4 w-4" strokeWidth={3} aria-hidden="true" />
        </li>
    )}
    </ul>;


  return (
    <div ref={ref} aria-hidden="true" className="marquee overflow-hidden bg-brand-600 py-5 text-white">
      <div className="marquee-track">
        {row('a')}
        {row('b')}
      </div>
    </div>);

}