import { prefersReducedMotion } from '../core/env.js';

const GRID = 1344;
const INDENT = 227;
const FRAME_WIDTH = 448;
const FRAME_HEIGHT = 229;
const TOUCH_FOLLOW = 0.9;
const MAX_FRAME = 64;
const SETTLE_EPSILON = 2e-4;

const progressBetween = (value, start, end) => Math.min(Math.max((value - start) / (end - start), 0), 1);
const easeInOut = (progress) => (1 - Math.cos(Math.PI * progress)) / 2;
const round = (value) => Number(value.toFixed(4));

export default function initGreener() {
  const section = document.querySelector('[data-greener]');
  if (!section || prefersReducedMotion()) return;

  const frame = section.querySelector('.greener_media');
  const image = frame.querySelector('img');
  const sticky = section.querySelector('.greener_sticky');
  const container = section.querySelector('.container-large');
  const ScrollTimeline = window.ScrollTimeline;
  const isTouch = matchMedia('(pointer:coarse)').matches;

  let start;
  let phases;
  let frameHeight;
  let frameWidth;
  let viewportWidth;
  let current = null;
  let lastTime = 0;
  let frameRequest = 0;
  let animations = [];

  const measure = () => {
    viewportWidth = innerWidth;
    frameHeight = frame.offsetHeight;
    frameWidth = frame.offsetWidth;

    const box = container.getBoundingClientRect();
    const indent = (box.width * INDENT) / GRID;
    const smallWidth = box.width - 2 * indent;
    const smallHeight = (smallWidth * FRAME_HEIGHT) / FRAME_WIDTH;
    const sectionTop = section.getBoundingClientRect().top + scrollY;
    const stickyHeight = sticky.offsetHeight;
    const pin = section.offsetHeight - stickyHeight;

    start = {
      x: box.left + indent,
      height: smallHeight,
      scaleX: smallWidth / frameWidth,
      scaleY: smallHeight / frameHeight,
      reveal: 1 - smallHeight / frameHeight,
    };
    phases = [sectionTop - stickyHeight, sectionTop, sectionTop + pin, sectionTop + pin + stickyHeight];
  };

  const progressAt = (y) => {
    if (y < phases[1]) return (y - phases[0]) / (phases[1] - phases[0]);
    if (y < phases[2]) return 1 + (1.4 * (y - phases[1])) / (phases[2] - phases[1]);
    return 2.4 + (y - phases[2]) / (phases[3] - phases[2]);
  };

  const draw = (progress) => {
    const grow = easeInOut(progressBetween(progress, 1, 2.1));
    const rest = 1 - grow;
    const exit = ScrollTimeline ? 0 : progressBetween(progress, 2.4, 3.4);
    const scaleX = start.scaleX * rest + grow;
    const scaleY = start.scaleY * rest + grow;
    const cover = Math.max(scaleX, scaleY);
    const zoom = 1 + 0.15 * progressBetween(progress, start.reveal, 2.1);
    const exitScale = 1 + 0.2 * exit;
    const radius = 4 * rest;

    frame.style.opacity = round(progressBetween(progress, start.reveal, start.reveal + 0.35));
    frame.style.transform = `translate3d(${round(start.x * rest - 0.1 * exit * frameWidth)}px,${round((frameHeight - start.height) * rest + 0.6 * exit * frameHeight)}px,0) scale(${round(scaleX * exitScale)},${round(scaleY * exitScale)})`;
    frame.style.borderRadius = radius ? `${round(radius / scaleX)}px/${round(radius / scaleY)}px` : '0';
    image.style.transform = `scale(${round((cover / scaleX) * zoom)},${round((cover / scaleY) * zoom)})`;
    image.style.opacity = round(1 - 0.8 * exit);
  };

  const loop = (now) => {
    frameRequest = 0;
    const target = progressAt(scrollY);
    const delta = Math.min(now - (lastTime || now), MAX_FRAME);
    lastTime = now;

    current =
      isTouch && current !== null ? current + (target - current) * (1 - TOUCH_FOLLOW ** (delta / 16.7)) : target;
    draw(current);

    if (Math.abs(target - current) > SETTLE_EPSILON) request();
    else lastTime = 0;
  };

  const request = () => {
    if (!frameRequest) frameRequest = requestAnimationFrame(loop);
  };

  const rebuild = () => {
    animations.forEach((animation) => animation.cancel());
    measure();
    current = null;
    request();

    if (!ScrollTimeline) return;

    const options = {
      timeline: new ScrollTimeline({ source: document.documentElement }),
      rangeStart: `${phases[2]}px`,
      rangeEnd: `${phases[3]}px`,
      fill: 'both',
      duration: 'auto',
    };
    sticky.style.transformOrigin = '0 0';
    animations = [
      sticky.animate(
        [
          { transform: 'translate3d(0,0,0)' },
          { transform: `translate3d(${-0.1 * frameWidth}px,${0.6 * frameHeight}px,0) scale(1.2)` },
        ],
        options,
      ),
      image.animate([{ opacity: 1 }, { opacity: 0.2 }], options),
    ];
  };

  rebuild();

  addEventListener('scroll', request, { passive: true });
  addEventListener('resize', () => {
    if (innerWidth !== viewportWidth || !isTouch) rebuild();
  });
  addEventListener('load', rebuild);
  document.fonts.ready.then(rebuild);
}
