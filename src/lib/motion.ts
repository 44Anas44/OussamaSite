import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };

/** True when the visitor asked the OS for reduced motion. Animations render their final state instead. */
export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

// The single smooth-scroll engine (Lenis) is created in <SmoothScroll /> and shared from here.
let lenisInstance: Lenis | null = null;
export function setLenis(instance: Lenis | null) {
  lenisInstance = instance;
}
export function getLenis(): Lenis | null {
  return lenisInstance;
}