import { getStickyChild, prefersReducedMotion, syncPinOffset } from '../core/env.js';

const findHorizontalScroller = (frame) => {
  for (let parent = frame.parentElement; parent && parent !== document.body; parent = parent.parentElement) {
    if (/auto|scroll/.test(getComputedStyle(parent).overflowX)) return parent;
  }
  return null;
};

const createSwitcherRange = (section, frame) => {
  const items = [...section.querySelectorAll('[data-finishes-item]')];
  const index = items.indexOf(frame.closest('[data-finishes-item]'));
  if (index < 0) return null;

  const sticky = getStickyChild(section);
  const share = () => (section.offsetHeight - (sticky ? sticky.offsetHeight : innerHeight)) / items.length;

  return (target) => {
    const shift = syncPinOffset(section, sticky);
    target.rangeStart = `contain ${shift + index * share()}px`;
    target.rangeEnd = `contain ${shift + (index + 1) * share()}px`;
  };
};

const setupFrame = (frame) => {
  const image = frame.querySelector('img');
  if (!image) return;

  const amount = Number(frame.dataset.parallax) || 5;
  const switcher = frame.closest('[data-finishes]');
  const options = { fill: 'both', duration: 'auto', easing: 'linear' };
  let subject = frame;
  let applyRange = null;

  if (switcher) {
    subject = switcher;
    applyRange = createSwitcherRange(switcher, frame);
    applyRange?.(options);
  } else {
    subject = findHorizontalScroller(frame) ?? frame;
  }

  options.timeline = new window.ViewTimeline({ subject });

  const animation = image.animate(
    [
      { translate: `0 ${-amount}%`, scale: '1.12' },
      { translate: `0 ${amount}%`, scale: '1.22' },
    ],
    options,
  );

  if (applyRange) addEventListener('resize', () => applyRange(animation));
};

export default function initParallax() {
  if (!window.ViewTimeline || prefersReducedMotion()) return;
  document.querySelectorAll('[data-parallax]').forEach(setupFrame);
}
