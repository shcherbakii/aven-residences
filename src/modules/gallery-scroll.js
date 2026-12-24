import { prefersReducedMotion } from '../core/env.js';

const ITEM_SELECTOR = '.gallery_item';
const MEDIA_SELECTOR = '[data-gallery-open]';
const HOLD = 0.2;
const ENTER_SHIFT = 80;
const LEAVE_SHIFT = 60;

const smooth = (value) => value * value * (3 - 2 * value);

const clamp = (value) => Math.min(Math.max(value, 0), 1);

const stateAt = (position) => {
  if (position > HOLD) {
    const progress = smooth(clamp((position - HOLD) / (1 - HOLD)));
    return { shift: ENTER_SHIFT * progress, opacity: 1 - progress };
  }

  if (position < -HOLD) {
    const progress = clamp((-position - HOLD) / (1 - HOLD));
    return { shift: -LEAVE_SHIFT * progress * progress, opacity: 1 - smooth(progress) };
  }

  return { shift: 0, opacity: 1 };
};

const initScrollMotion = (list) => {
  let entries = [];
  let frame = 0;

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
    frame = 0;
    const middle = scrollY + innerHeight / 2;

    entries.forEach(({ media, center, half }) => {
      const position = (center - middle) / (innerHeight / 2 + half);
      if (Math.abs(position) > 1.05) return;

      const { shift, opacity } = stateAt(position);
      media.style.transform = `translate3d(0, ${shift.toFixed(2)}px, 0)`;
      media.style.opacity = opacity.toFixed(3);
    });
  };

  const request = () => {
    if (!frame) frame = requestAnimationFrame(render);
  };

  const refresh = () => {
    measure();
    request();
  };

  new ResizeObserver(refresh).observe(list);
  addEventListener('resize', refresh);
  addEventListener('scroll', request, { passive: true });
  refresh();
};

const initSoftReveal = (list) => {
  const observer = new IntersectionObserver(
    (records) => {
      records.forEach(({ isIntersecting, target }) => {
        if (!isIntersecting) return;
        target.classList.add('is-shown');
        observer.unobserve(target);
      });
    },
    { rootMargin: '0px 0px -8% 0px' },
  );

  list.querySelectorAll(MEDIA_SELECTOR).forEach((media) => observer.observe(media));
};

export default function initGalleryScroll() {
  const list = document.querySelector('[data-gallery-list]');
  if (!list || prefersReducedMotion()) return;

  if (matchMedia('(hover: hover) and (pointer: fine)').matches) initScrollMotion(list);
  else initSoftReveal(list);
}
