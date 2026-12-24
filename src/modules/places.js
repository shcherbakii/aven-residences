import { onReady } from '../core/env.js';

const setupScrollbar = (scroller) => {
  const aside = scroller.parentNode;
  const thumb = aside.querySelector('[data-places-thumb]');
  let frame = 0;

  const update = () => {
    frame = 0;
    const max = scroller.scrollHeight - scroller.clientHeight;
    const y = scroller.scrollTop;
    const travel = thumb.parentNode.clientHeight - thumb.offsetHeight;

    thumb.style.transform = `translateY(${max > 0 ? (travel * y) / max : 0}px)`;
    aside.classList.toggle('is-static', max <= 1);
    aside.classList.toggle('is-scrolled', y > 1);
    aside.classList.toggle('is-end', y >= max - 1);
  };

  const request = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };

  scroller.addEventListener('scroll', request, { passive: true });
  new ResizeObserver(request).observe(scroller);
  new MutationObserver(request).observe(scroller, { childList: true, subtree: true });
  update();
};

export default function initPlaces() {
  onReady(() => document.querySelectorAll('[data-places-scroll]').forEach(setupScrollbar));
}
