import { prefersReducedMotion } from '../core/env.js';

const DEFAULT_SPEED = 24;
const MAX_FRAME = 50;

const setupTicker = (el, reduced) => {
  const track = el.querySelector('[data-ticker-track]');
  if (!track?.children.length) return;

  const items = [...track.children];
  const speed = parseFloat(el.dataset.ticker) || DEFAULT_SPEED;
  let loopWidth = 0;
  let offset = 0;
  let visible = false;
  let drag = null;
  let lastTime = 0;

  const fill = () => {
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    loopWidth = items.reduce((sum, item) => sum + item.getBoundingClientRect().width + gap, 0);
    if (!loopWidth) return;

    while (track.scrollWidth < el.clientWidth + loopWidth) {
      items.forEach((item) => {
        const clone = item.cloneNode(true);
        clone.setAttribute('aria-hidden', 'true');
        track.appendChild(clone);
      });
    }
  };

  const render = () => {
    if (loopWidth) {
      offset %= loopWidth;
      if (offset > 0) offset -= loopWidth;
    }
    track.style.transform = `translate3d(${offset}px,0,0)`;
  };

  const loop = (time) => {
    const delta = lastTime ? Math.min(time - lastTime, MAX_FRAME) : 0;
    lastTime = time;
    if (!drag && !reduced) offset -= (speed * delta) / 1000;
    render();

    if (visible) requestAnimationFrame(loop);
    else lastTime = 0;
  };

  new IntersectionObserver(([entry]) => {
    const wasVisible = visible;
    visible = entry.isIntersecting;
    if (visible && !wasVisible) requestAnimationFrame(loop);
  }).observe(el);

  el.addEventListener('pointerdown', (event) => {
    drag = { start: event.clientX, offset };
    el.setPointerCapture(event.pointerId);
  });
  el.addEventListener('pointermove', (event) => {
    if (!drag) return;
    offset = drag.offset + event.clientX - drag.start;
    render();
  });

  const endDrag = () => (drag = null);
  el.addEventListener('pointerup', endDrag);
  el.addEventListener('pointercancel', endDrag);

  addEventListener('resize', fill);
  if (document.readyState !== 'complete') addEventListener('load', fill);
  fill();
};

export default function initTicker() {
  const reduced = prefersReducedMotion();
  document.querySelectorAll('[data-ticker]').forEach((el) => setupTicker(el, reduced));
}
