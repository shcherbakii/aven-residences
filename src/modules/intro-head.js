import { prefersReducedMotion, storage } from '../core/env.js';
import { INTRO_KEY } from '../core/keys.js';

const FALLBACK_DELAY = 4000;

export default function initIntroHead() {
  if (prefersReducedMotion() || !storage.available()) return;

  const root = document.documentElement;
  const firstVisit = !storage.get(INTRO_KEY);

  root.classList.add('is-hero');
  if (firstVisit) root.classList.add('is-intro', 'is-entering');

  setTimeout(() => {
    if (!window.siteIntro) root.classList.remove('is-hero', 'is-intro');
  }, FALLBACK_DELAY);
}
