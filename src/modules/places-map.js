import { onReady } from '../core/env.js';

const ZOOM = 1.6;

const setupMap = (root) => {
  const map = root.querySelector('[data-places-map]');
  const canvas = map.querySelector('[data-places-canvas]');
  const dots = [...map.querySelectorAll('[data-place-dot]')];
  let current = null;

  dots.forEach((dot) => {
    dot.style.setProperty('--map-x', `${dot.dataset.mapX}%`);
    dot.style.setProperty('--map-y', `${dot.dataset.mapY}%`);
  });
  map.classList.add('is-ready');

  const findDot = (key) => dots.find((dot) => dot.dataset.placeDot === key);

  const zoomTo = (dot) => {
    const width = map.clientWidth;
    const height = map.clientHeight;
    const scale = dot ? ZOOM : 1;
    let x = 0;
    let y = 0;

    if (dot) {
      x = Math.min(0, Math.max(width - width * scale, width / 2 - (scale * width * dot.dataset.mapX) / 100));
      y = Math.min(0, Math.max(height - height * scale, height / 2 - (scale * height * dot.dataset.mapY) / 100));
    }

    canvas.style.transform = dot ? `translate(${x}px,${y}px) scale(${scale})` : '';
    canvas.style.setProperty('--map-zoom', scale);
  };

  const select = (button) => {
    root
      .querySelectorAll('[data-place][aria-pressed="true"]')
      .forEach((pressed) => pressed.setAttribute('aria-pressed', 'false'));
    dots.forEach((dot) => dot.classList.remove('is-active'));

    current = button ? button.dataset.place : null;
    const dot = current && findDot(current);
    if (button) button.setAttribute('aria-pressed', 'true');
    if (dot) dot.classList.add('is-active');
    zoomTo(dot);
  };

  root.addEventListener('click', (event) => {
    const button = event.target.closest('[data-place]');
    if (button) select(button.dataset.place === current ? null : button);
  });

  const syncWithList = () => {
    const buttons = [...root.querySelectorAll('[data-place]')];
    const visible = new Set(buttons.map((button) => button.dataset.place));
    map.classList.toggle('is-filtered', buttons.length < dots.length);
    dots.forEach((dot) => dot.classList.toggle('is-match', visible.has(dot.dataset.placeDot)));
    if (current && !visible.has(current)) select(null);
  };

  new MutationObserver(syncWithList).observe(root.querySelector('[data-places-scroll]'), {
    childList: true,
    subtree: true,
  });
  syncWithList();

  addEventListener('resize', () => {
    if (current) zoomTo(findDot(current));
  });
};

export default function initPlacesMap() {
  onReady(() => document.querySelectorAll('[data-places=map]').forEach(setupMap));
}
