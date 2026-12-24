import { prefersReducedMotion } from '../core/env.js';

const ITEM_SELECTOR = '.gallery_item';
const MEDIA_SELECTOR = '[data-gallery-open]';
const HOLD = 0.2;
const ENTER_SHIFT = 80;
const LEAVE_SHIFT = 60;

const smooth = (value) => value * value * (3 - 2 * value);

const clamp = (value) => Math.min(Math.max(value, 0), 1);

const shiftAt = (position) => {
  if (position > HOLD) return ENTER_SHIFT * smooth(clamp((position - HOLD) / (1 - HOLD)));

  if (position < -HOLD) {
    const progress = clamp((-position - HOLD) / (1 - HOLD));
    return -LEAVE_SHIFT * progress * progress;
  }

  return 0;
};

const initScrollMotion = (list) => {
  let entries = [];

  const measure = () => {
    entries = [...list.querySelectorAll(ITEM_SELECTOR)].map((item) => {
      const rect = item.getBoundingClientRect();
      return {
        media: item.querySelector(MEDIA_SELECTOR),
        center: rect.top + scrollY + rect.height / 2,
        half: rect.height / 2,
      };
    });
  };

  const render = () => {
    const middle = scrollY + innerHeight / 2;

    entries.forEach(({ media, center, half }) => {
      const position = (center - middle) / (innerHeight / 2 + half);
      const visible = Math.abs(position) <= 1.05;
      media.style.willChange = visible ? 'transform' : '';
      if (visible) media.style.transform = `translate3d(0, ${shiftAt(position).toFixed(2)}px, 0)`;
    });
  };

  const refresh = () => {
    measure();
    render();
  };

  new ResizeObserver(refresh).observe(list);
  addEventListener('resize', refresh);
  addEventListener('scroll', render, { passive: true });
  refresh();
};

const initCssMotion = (list) => {
  const results = list.closest('.w-dyn-list');

  window.FinsweetAttributes ||= [];
  window.FinsweetAttributes.push([
    'list',
    (lists) => {
      const instance = lists.find((item) => item.listElement === list);
      if (!instance) return;

      const enable = (items) => {
        results.classList.add('is-scroll-ready');
        return items;
      };

      instance.addHook('afterRender', enable);
      if (!instance.currentHook) enable();
    },
  ]);
};

export default function initGalleryScroll() {
  const list = document.querySelector('[data-gallery-list]');
  if (!list || prefersReducedMotion()) return;

  if (matchMedia('(hover: hover) and (pointer: fine)').matches) initScrollMotion(list);
  else initCssMotion(list);
}
