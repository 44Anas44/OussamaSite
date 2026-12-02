import React, { useLayoutEffect, useRef } from 'react';
import { gsap, prefersReducedMotion } from '../../lib/motion';

interface AnimatedHeadingProps {
  text: string;
  as?: 'h1' | 'h2' | 'h3' | 'p';
  id?: string;
  className?: string;
  /** Play on page load (hero) instead of when scrolled into view. */
  intro?: boolean;
}

/**
 * Word-by-word masked reveal. The full text stays available to assistive tech through a
 * visually-hidden copy; the split words are aria-hidden and decorative. Without motion,
 * the words simply render in place.
 */
export function AnimatedHeading({ text, as: Tag = 'h2', id, className, intro = false }: AnimatedHeadingProps) {
  const ref = useRef<HTMLElement>(null);
  const words = text.split(' ');

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const targets = el.querySelectorAll('[data-split-word]');
    const ctx = gsap.context(() => {
      const vars: gsap.TweenVars = {
        yPercent: 110,
        rotate: 2.5,
        duration: 0.95,
        ease: 'power4.out',
        stagger: 0.055,
        clearProps: 'transform'
      };
      if (intro) {
        gsap.from(targets, { ...vars, delay: 0.2 });
      } else {
        gsap.from(targets, { ...vars, scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
      }
    }, el);
    return () => ctx.revert();
  }, [text, intro]);

  const Comp = Tag as React.ElementType;
  return (
    <Comp ref={ref} id={id} className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, i) =>
        <React.Fragment key={`${word}-${i}`}>
            <span className="-my-[0.1em] inline-block overflow-hidden py-[0.1em] align-bottom">
              <span data-split-word className="inline-block origin-left">
                {word}
              </span>
            </span>
            {i < words.length - 1 ? ' ' : ''}
          </React.Fragment>
        )}
      </span>
    </Comp>);

}