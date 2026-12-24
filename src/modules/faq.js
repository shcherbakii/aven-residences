import { prefersReducedMotion } from '../core/env.js';

const DURATION = 500;
const EASING = 'cubic-bezier(0.65,0,0.35,1)';

export default function initFaq() {
  const items = [...document.querySelectorAll('.faq_item')];
  if (!items.length) return;

  const reduced = prefersReducedMotion();
  if (!items.some((item) => item.open)) items[0].open = true;

  const isOpen = (item) => item.open && !item.classList.contains('is-closing');

  const toggle = (item, open) => {
    if (isOpen(item) === open) return;

    const answer = item.querySelector('.faq_answer');
    const state = item.faqState ?? (item.faqState = {});
    const startHeight = item.offsetHeight;
    const startOpacity = item.open ? Number(getComputedStyle(answer).opacity) : 0;

    state.height?.cancel();
    state.fade?.cancel();

    if (reduced) {
      item.classList.remove('is-closing');
      item.open = open;
      return;
    }

    let endHeight;
    item.style.overflow = 'hidden';

    if (open) {
      item.classList.remove('is-closing');
      item.open = true;
      endHeight = item.offsetHeight;
      state.fade = answer.animate(
        { opacity: [startOpacity, 1], transform: ['translateY(-0.5rem)', 'translateY(0)'] },
        { duration: DURATION, easing: EASING },
      );
    } else {
      item.classList.add('is-closing');
      endHeight = item.offsetHeight - answer.offsetHeight;
      state.fade = answer.animate(
        { opacity: [startOpacity, 0] },
        { duration: DURATION * 0.6, easing: 'ease-out', fill: 'forwards' },
      );
    }

    state.height = item.animate(
      { height: [`${startHeight}px`, `${endHeight}px`] },
      { duration: DURATION, easing: EASING },
    );
    state.height.onfinish = () => {
      if (!open) {
        item.open = false;
        item.classList.remove('is-closing');
      }
      item.style.overflow = '';
      state.fade?.cancel();
      state.height = state.fade = null;
    };
  };

  items.forEach((item) => {
    const question = item.querySelector('.faq_question');
    if (!question || !item.querySelector('.faq_answer')) return;

    question.addEventListener('click', (event) => {
      event.preventDefault();
      const open = !isOpen(item);
      if (open) items.forEach((other) => other !== item && toggle(other, false));
      toggle(item, open);
    });
  });
}
