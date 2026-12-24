import { onReady } from '../core/env.js';

const DIRECTION_THRESHOLD = 4;

export default function initNavScroll() {
  onReady(() => {
    const header = document.querySelector('.navbar_component');
    if (!header) return;

    let frame = 0;
    let lastY = scrollY;

    const update = () => {
      frame = 0;
      const y = scrollY;
      const delta = y - lastY;

      header.classList.toggle('is-scrolled', y > 0);

      if (Math.abs(delta) > DIRECTION_THRESHOLD) {
        const menuOpen = document.documentElement.classList.contains('is-menu-open');
        header.classList.toggle('is-hidden', delta > 0 && y > header.offsetHeight && !menuOpen);
        lastY = y;
      }
    };

    update();
    addEventListener(
      'scroll',
      () => {
        if (!frame) frame = requestAnimationFrame(update);
      },
      { passive: true },
    );
  });
}
