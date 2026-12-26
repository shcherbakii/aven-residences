import { REVEAL_START } from '../core/keys.js';

const EASE = 'expo';
const EASE_IN_OUT = 'expo.inOut';
const CLIP_HIDDEN = 'inset(100% 0% 0% 0%)';
const RISE = { y: 24, autoAlpha: 0, duration: 1.4, ease: 'power3', clearProps: 'transform' };
const PHONE_QUERY = 768;

const buildStagger = (el, delay, gsap, ScrollTrigger) => {
  const children = [...el.children];
  let batchIndex = 0;

  gsap.set(children, { y: 24, autoAlpha: 0 });
  ScrollTrigger.batch(children, {
    start: REVEAL_START,
    once: true,
    onEnter: (batch) => gsap.to(batch, { ...RISE, y: 0, autoAlpha: 1, stagger: 0.08, delay: batchIndex++ ? 0 : delay }),
  });
};

const buildChars = (el, timeline, held, gsap) => {
  const isPhone = innerWidth < PHONE_QUERY;
  const lines = [...el.querySelectorAll('.heading-line')];
  const masks = [];

  (lines.length ? lines : [el]).forEach((line, index) => {
    const split = window.SplitText.create(line, { type: 'words, chars', deepSlice: false });
    const grows = line.querySelectorAll('[data-grow-source]');
    const lineMasks = isPhone
      ? split.chars.map((char) => {
          const wrapper = document.createElement('span');
          wrapper.style.display = 'inline-block';
          char.before(wrapper);
          wrapper.append(char);
          return wrapper;
        })
      : [line];

    masks.push(...lineMasks);
    gsap.set(lineMasks, { clipPath: isPhone ? 'inset(-.3em -.2em)' : 'inset(-.5em -100vw -.2em)' });
    timeline.from(split.chars, { yPercent: 135, duration: 1.3, ease: EASE, stagger: 0.025 }, index * 0.15);
    if (grows.length) timeline.from(grows, { clipPath: CLIP_HIDDEN, duration: 1.3, ease: EASE_IN_OUT }, index * 0.15);
  });

  if (!held) timeline.eventCallback('onComplete', () => gsap.set(masks, { clearProps: 'clipPath' }));
};

const buildMedia = (el, timeline) => {
  timeline.from(el, { clipPath: CLIP_HIDDEN, duration: 1.4, ease: EASE_IN_OUT, clearProps: 'clipPath' });

  const images = el.querySelectorAll('img');
  if (images.length === 1 && !el.dataset.parallax) {
    timeline.from(images, { scale: 1.2, duration: 1.8, ease: EASE, clearProps: 'transform' }, 0);
  }
};

const buildReveal = (el, gsap, ScrollTrigger) => {
  const type = el.dataset.reveal;
  const delay = Number(el.dataset.revealDelay) || 0;
  const held = el.closest('[data-finishes-item],[data-reveal-hold]');

  gsap.set(el, { visibility: 'visible' });

  if (type === 'stagger') {
    buildStagger(el, delay, gsap, ScrollTrigger);
    return;
  }

  const timeline = gsap.timeline({ paused: true, delay });

  if (type === 'chars') buildChars(el, timeline, held, gsap);
  else if (type === 'fade') timeline.from(el, { autoAlpha: 0, duration: 1.2, ease: 'power2', clearProps: 'all' });
  else if (type === 'media') buildMedia(el, timeline);
  else timeline.from(el, { ...RISE });

  timeline.progress(1, true).progress(0, true);

  if (held) {
    el.siteReveal = timeline;
    return;
  }

  ScrollTrigger.create({ trigger: el, start: REVEAL_START, once: true, onEnter: () => timeline.play() });
};

export default function initMotion() {
  const root = document.documentElement;
  const { gsap, ScrollTrigger, SplitText } = window;

  if (!root.classList.contains('is-motion') || !gsap || !SplitText) {
    root.classList.remove('is-motion');
    return;
  }

  gsap.registerPlugin(ScrollTrigger, SplitText);

  const init = () => {
    document.querySelectorAll('[data-reveal]').forEach((el) => buildReveal(el, gsap, ScrollTrigger));
    root.classList.remove('is-motion');
    dispatchEvent(new Event('site:reveal'));
  };

  Promise.all([document.fonts.ready, window.siteCurtain]).then(init, init);
}
