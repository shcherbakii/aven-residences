import { storage } from '../core/env.js';
import { INTRO_KEY } from '../core/keys.js';

const DURATION = 1800;
const EASE_OUT = 'cubic-bezier(.22,.61,.36,1)';
const EASE_IN_OUT = 'cubic-bezier(.37,0,.63,1)';
const CURTAIN_MIN = 2200;
const LOAD_TIMEOUT_FIRST = 6000;
const LOAD_TIMEOUT_REPEAT = 3000;
const TEXT_LEAD = 600;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const decode = (image) => (image.decode ? image.decode().catch(() => {}) : null);

export default function initIntro() {
  const root = document.documentElement;
  const hero = document.querySelector('[data-hero-intro]');
  if (!hero || !root.classList.contains('is-hero')) return;

  const firstVisit = root.classList.contains('is-intro');
  const sky = document.querySelector('.hero_sky');
  const building = document.querySelector('.hero_building');
  const overlay = document.querySelector('.hero_overlay');

  let resolveReady;
  let resolveDone;
  window.siteIntro = {
    ready: new Promise((resolve) => (resolveReady = resolve)),
    done: new Promise((resolve) => (resolveDone = resolve)),
  };
  storage.set(INTRO_KEY, 1);

  const finish = () => {
    root.classList.remove('is-hero', 'is-intro');
    [sky, building, overlay].forEach((el) => el?.getAnimations().forEach((animation) => animation.cancel()));
    window.lenis?.start();
  };

  if (!sky || !building || !overlay || !sky.animate) {
    resolveReady();
    resolveDone();
    finish();
    return;
  }

  if (firstVisit) window.lenis?.stop();

  const startedAt = performance.now();
  const delay = firstVisit ? 600 : root.classList.contains('is-entering') ? 500 : 0;
  const imagesLoaded = Promise.race([
    Promise.all([sky, building].map(decode)),
    wait(firstVisit ? LOAD_TIMEOUT_FIRST : LOAD_TIMEOUT_REPEAT),
  ]);

  imagesLoaded
    .then(() => wait(firstVisit ? Math.max(0, CURTAIN_MIN - (performance.now() - startedAt)) : 0))
    .then(() => {
      resolveReady();
      const options = { duration: DURATION, delay, easing: EASE_OUT, fill: 'both' };

      sky.animate([{ transform: 'translateY(-28.24%)' }, { transform: 'translateY(-47.06%)' }], options);
      building.animate([{ transform: 'translateY(41.3%)' }, { transform: 'translateY(0)' }], options);
      overlay
        .animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: DURATION + 200,
          delay,
          easing: EASE_IN_OUT,
          fill: 'both',
        })
        .finished.then(finish);

      setTimeout(resolveDone, delay + DURATION - TEXT_LEAD);
    });
}
