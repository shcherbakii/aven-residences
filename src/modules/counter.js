import { prefersReducedMotion } from '../core/env.js';
import { REVEAL_START } from '../core/keys.js';

const NUMBER_PATTERN = /^(\D*)(\d[\d,]*)([\s\S]*)$/;
const RANGE_PATTERN = /^\s*[-–]\s*\d/;

const setupCounter = (el, gsap, ScrollTrigger) => {
  const original = el.textContent;
  const match = original.match(NUMBER_PATTERN);
  if (!match || RANGE_PATTERN.test(match[3])) return;

  const [, prefix, digits, suffix] = match;
  const target = Number(digits.replace(/,/g, ''));
  const grouped = digits.includes(',');
  const state = { value: 0 };
  const render = (value) => {
    el.textContent = prefix + (grouped ? value.toLocaleString('en-US') : value) + suffix;
  };

  el.style.minWidth = `${el.offsetWidth}px`;
  render(0);

  ScrollTrigger.create({
    trigger: el,
    start: REVEAL_START,
    once: true,
    onEnter: () =>
      gsap.to(state, {
        value: target,
        duration: 2.2,
        delay: 0.3,
        ease: 'expo.out',
        onUpdate: () => render(Math.round(state.value)),
        onComplete: () => {
          el.textContent = original;
          el.style.minWidth = '';
        },
      }),
  });
};

export default function initCounter() {
  const { gsap, ScrollTrigger } = window;
  if (!gsap || !ScrollTrigger || prefersReducedMotion()) return;

  gsap.registerPlugin(ScrollTrigger);
  document.fonts.ready.then(() => {
    document.querySelectorAll('[data-count]').forEach((el) => setupCounter(el, gsap, ScrollTrigger));
  });
}
