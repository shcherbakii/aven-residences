import { prefersReducedMotion } from '../core/env.js';

export default function initSmoothScroll() {
  if (!window.Lenis || prefersReducedMotion()) return;

  const { gsap, ScrollTrigger } = window;
  const lenis = new window.Lenis({ autoRaf: !gsap, allowNestedScroll: true, anchors: true });
  window.lenis = lenis;

  if (gsap) {
    if (ScrollTrigger) lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(100, 33);
  }

  document.querySelectorAll('dialog').forEach((dialog) => {
    new MutationObserver(() => (dialog.open ? lenis.stop() : lenis.start())).observe(dialog, {
      attributes: true,
      attributeFilter: ['open'],
    });
  });
}
