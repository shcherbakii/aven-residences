import { prefersReducedMotion } from '../core/env.js';

const FOLLOW = 0.2;
const SETTLE = 0.1;

const setupCursor = (host, still) => {
  const dot = host.querySelector('[data-cursor-dot]');
  if (!dot) return;

  const target = { x: 0, y: 0 };
  const position = { x: 0, y: 0 };
  let frame = 0;

  const paint = () => {
    dot.style.transform = `translate3d(${position.x}px, ${position.y}px, 0) translate(-50%, -50%)`;
  };

  const jump = () => {
    position.x = target.x;
    position.y = target.y;
    paint();
  };

  const tick = () => {
    position.x += (target.x - position.x) * FOLLOW;
    position.y += (target.y - position.y) * FOLLOW;
    paint();
    const moving = Math.abs(target.x - position.x) + Math.abs(target.y - position.y) > SETTLE;
    frame = moving ? requestAnimationFrame(tick) : 0;
  };

  const read = (event) => {
    const rect = host.getBoundingClientRect();
    target.x = event.clientX - rect.left;
    target.y = event.clientY - rect.top;
  };

  host.addEventListener('pointerenter', (event) => {
    read(event);
    jump();
    host.classList.add('is-cursor');
  });

  host.addEventListener('pointermove', (event) => {
    read(event);
    if (still) jump();
    else if (!frame) frame = requestAnimationFrame(tick);
  });

  host.addEventListener('pointerleave', () => host.classList.remove('is-cursor'));
};

export default function initCursor() {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const still = prefersReducedMotion();
  document.querySelectorAll('[data-cursor]').forEach((host) => setupCursor(host, still));
}
