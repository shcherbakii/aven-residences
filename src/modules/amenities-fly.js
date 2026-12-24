import { prefersReducedMotion } from '../core/env.js';

const MOVE_STEPS = 24;
const TOUCH_FOLLOW = 0.9;
const SETTLE_EPSILON = 2e-4;
const MAX_FRAME = 64;

const easeInOut = (progress) => (1 - Math.cos(Math.PI * progress)) / 2;

export default function initAmenitiesFly() {
  const section = document.querySelector('[data-amenities]');
  const frame = section?.querySelector('.amenities_slider');
  const source = document.querySelector('[data-grow-source]');
  if (!frame) return;

  if (!source || prefersReducedMotion()) {
    section.classList.add('is-grown');
    return;
  }

  const sticky = frame.parentElement;
  const image = frame.querySelector('img');
  const heading = source.closest('h2');
  const ScrollTimeline = window.ScrollTimeline;
  const isTouch = matchMedia('(pointer:coarse)').matches;

  let from;
  let to;
  let startY;
  let endY;
  let width;
  let animations = [];
  let frameRequest = 0;
  let current = null;
  let lastDrawn = null;
  let lastTime = 0;

  const measure = () => {
    const sourceRect = source.getBoundingClientRect();
    const sectionTop = section.getBoundingClientRect().top + scrollY;

    from = { x: sourceRect.left, y: sourceRect.top + scrollY, w: sourceRect.width, h: sourceRect.height };
    to = { x: frame.offsetLeft, y: sectionTop, w: frame.offsetWidth, h: frame.offsetHeight };
    startY = heading.getBoundingClientRect().bottom + scrollY - innerHeight * 0.9;
    endY = Math.max(sectionTop, startY + 1);
    width = innerWidth;
  };

  const progressAt = (y) => easeInOut(Math.min(Math.max((y - startY) / (endY - startY), 0), 1));

  const moveTransform = (progress) =>
    progress < 1 ? `translate3d(${(from.x - to.x) * (1 - progress)}px,${(from.y - to.y) * (1 - progress)}px,0)` : '';

  const drawSize = (progress) => {
    if (progress === lastDrawn) return;
    lastDrawn = progress;

    const rest = 1 - progress;
    const scaleX = (from.w * rest + to.w * progress) / to.w;
    const scaleY = (from.h * rest + to.h * progress) / to.h;
    const cover = Math.max(scaleX, scaleY);
    const zoom = 4 * progress * rest;

    frame.style.transform = progress < 1 ? `scale(${scaleX},${scaleY})` : '';
    if (image) {
      image.style.transform =
        progress < 1
          ? `translateY(${-6 * zoom}%) scale(${(cover / scaleX) * (1 + 0.12 * zoom)},${(cover / scaleY) * (1 + 0.12 * zoom)})`
          : '';
    }
    frame.style.setProperty('--grow', progress);
  };

  const loop = (now) => {
    frameRequest = 0;
    const target = progressAt(scrollY);
    const delta = Math.min(now - (lastTime || now), MAX_FRAME);
    lastTime = now;

    current =
      isTouch && current !== null ? current + (target - current) * (1 - TOUCH_FOLLOW ** (delta / 16.7)) : target;
    if (Math.abs(target - current) < SETTLE_EPSILON) current = target;

    drawSize(current);
    if (!ScrollTimeline) sticky.style.transform = moveTransform(target);
    section.classList.toggle('is-grown', scrollY >= endY);

    if (current !== target) request();
    else lastTime = 0;
  };

  const request = () => {
    if (!frameRequest) frameRequest = requestAnimationFrame(loop);
  };

  const rebuild = () => {
    animations.forEach((animation) => animation.cancel());
    sticky.style.transform = '';
    measure();
    current = lastDrawn = null;
    request();

    if (!ScrollTimeline) return;

    const keyframes = Array.from({ length: MOVE_STEPS + 1 }, (_, step) => ({
      transform: moveTransform(easeInOut(step / MOVE_STEPS)) || 'none',
    }));
    animations = [
      sticky.animate(keyframes, {
        timeline: new ScrollTimeline({ source: document.documentElement }),
        rangeStart: `${startY}px`,
        rangeEnd: `${endY}px`,
        fill: 'backwards',
        duration: 'auto',
      }),
    ];
  };

  rebuild();

  const replaceSource = () => source.classList.add('is-replaced');
  if (!image || (image.complete && image.naturalWidth)) replaceSource();
  else image.addEventListener('load', replaceSource, { once: true });

  addEventListener('scroll', request, { passive: true });
  addEventListener('resize', () => {
    if (innerWidth !== width || !isTouch) rebuild();
  });
  addEventListener('load', rebuild);
  document.fonts.ready.then(rebuild);
}
