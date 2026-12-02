import React, { useLayoutEffect, useRef } from 'react';
import { gsap, prefersReducedMotion } from '../../lib/motion';

interface ScrubTextProps {
  text: string;
  className?: string;
}

/** Words brighten as the paragraph travels through the viewport (scrubbed). Static and fully legible under reduced motion. */
export function ScrubText({ text, className }: ScrubTextProps) {
  const ref = useRef<HTMLParagraphElement>(null);
  const words = text.split(' ');

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el.querySelectorAll('[data-scrub-word]'),
        { opacity: 0.16 },
        {
          opacity: 1,
          ease: 'none',
          stagger: 0.12,
          scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 50%', scrub: true }
        }
      );
    }, el);
    return () => ctx.revert();
  }, [text]);

  return (
    <p ref={ref} className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, i) =>
        <React.Fragment key={`${word}-${i}`}>
            <span data-scrub-word>{word}</span>
            {i < words.length - 1 ? ' ' : ''}
          </React.Fragment>
        )}
      </span>
    </p>);

}