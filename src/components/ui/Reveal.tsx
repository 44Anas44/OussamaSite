import React, { useLayoutEffect, useRef } from 'react';
import { gsap, prefersReducedMotion } from '../../lib/motion';

interface RevealProps {
  as?: 'div' | 'ul' | 'ol' | 'section' | 'p';
  /** Animate direct children one after another instead of the element itself. */
  stagger?: boolean;
  delay?: number;
  className?: string;
  children: React.ReactNode;
}

/** Fade-and-rise reveal on scroll. Renders final state immediately under reduced motion. */
export function Reveal({ as: Tag = 'div', stagger = false, delay = 0, className, children }: RevealProps) {
  const ref = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const targets = stagger ? Array.from(el.children) : [el];
    if (targets.length === 0) return;
    const ctx = gsap.context(() => {
      gsap.from(targets, {
        y: 36,
        opacity: 0,
        duration: 0.9,
        ease: 'power3.out',
        stagger: stagger ? 0.09 : 0,
        delay,
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true }
      });
    }, el);
    return () => ctx.revert();
  }, [stagger, delay]);

  const Comp = Tag as React.ElementType;
  return (
    <Comp ref={ref} className={className}>
      {children}
    </Comp>);

}