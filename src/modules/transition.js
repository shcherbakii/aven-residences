import { storage } from '../core/env.js';
import { CURTAIN_KEY } from '../core/keys.js';

const EASE = 'expo.inOut';

const isPlainNavigation = (event, link) =>
  !event.defaultPrevented &&
  !event.button &&
  !event.metaKey &&
  !event.ctrlKey &&
  !event.shiftKey &&
  !event.altKey &&
  (!link.target || link.target === '_self') &&
  !link.hasAttribute('download');

export default function initTransition() {
  const root = document.documentElement;
  const { gsap } = window;
  const curtain = document.querySelector('[data-transition]');

  if (!gsap || !curtain || !root.classList.contains('is-motion')) {
    root.classList.remove('is-entering');
    return;
  }

  const logo = curtain.firstElementChild;
  const firstVisit = root.classList.contains('is-intro');

  window.siteCurtain = new Promise((resolve) => {
    const intro = window.siteIntro;
    const whenIntroDone = () => Promise.resolve(intro?.done).then(resolve);

    if (!root.classList.contains('is-entering')) {
      whenIntroDone();
      return;
    }

    gsap.set(curtain, { y: 0, yPercent: 0 });
    if (firstVisit) {
      gsap.fromTo(
        logo,
        { opacity: 0, scale: 0.92 },
        { opacity: 1, scale: 1, duration: 1.4, delay: 0.2, ease: 'power2.out' },
      );
    } else {
      gsap.set(logo, { opacity: 1 });
    }
    root.classList.remove('is-entering');

    Promise.resolve(intro?.ready).then(() => {
      const timeline = gsap.timeline({ delay: 0.15 }).to(logo, { opacity: 0, duration: 0.4, ease: 'power2.in' });

      if (firstVisit) {
        timeline
          .to(curtain, { opacity: 0, duration: 0.6, ease: 'power1.inOut' }, '-=.05')
          .set(curtain, { yPercent: 100, opacity: 1 });
      } else {
        timeline.to(curtain, { yPercent: -100, duration: 1, ease: EASE }, '-=.1');
      }

      timeline.call(whenIntroDone, null, '-=.55');
    });
  });

  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href]');
    if (!link || !isPlainNavigation(event, link)) return;

    const url = new URL(link.href, location.href);
    const samePage = url.pathname === location.pathname && url.search === location.search;
    if (url.origin !== location.origin || samePage) return;

    event.preventDefault();
    storage.set(CURTAIN_KEY, 1);
    window.lenis?.stop();

    gsap
      .timeline({ onComplete: () => (location.href = url.href) })
      .fromTo(curtain, { y: 0, yPercent: 100 }, { yPercent: 0, duration: 0.9, ease: EASE })
      .fromTo(logo, { opacity: 0 }, { opacity: 1, duration: 0.4, ease: 'power2.out' }, '-=.3');
  });

  addEventListener('pageshow', (event) => {
    if (!event.persisted) return;
    gsap.set(curtain, { yPercent: 100 });
    gsap.set(logo, { opacity: 0 });
    window.lenis?.start();
  });
}
