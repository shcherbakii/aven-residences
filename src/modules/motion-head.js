import { prefersReducedMotion, storage } from '../core/env.js';
import { CURTAIN_KEY } from '../core/keys.js';

const FALLBACK_DELAY = 4000;

export default function initMotionHead() {
  if (prefersReducedMotion()) return;

  const root = document.documentElement;
  root.classList.add('is-motion');

  if (storage.get(CURTAIN_KEY)) {
    storage.remove(CURTAIN_KEY);
    root.classList.add('is-entering');
  }

  setTimeout(() => {
    if (!window.siteCurtain) root.classList.remove('is-motion', 'is-entering');
  }, FALLBACK_DELAY);
}
