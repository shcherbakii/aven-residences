import { getStickyChild, syncPinOffset } from '../core/env.js';

const ENTRY_POINT = 0.92;
const MAX_PROGRESS = 0.9999;

const setupSwitcher = (section) => {
  const items = [...section.querySelectorAll('[data-finishes-item]')];
  const count = items.length;
  if (count < 2) return;

  const sticky = getStickyChild(section);
  let current = -1;
  let frame = 0;
  let seen = false;
  let shift = syncPinOffset(section, sticky);

  const playReveals = () => {
    if (!seen) return;
    items[current].querySelectorAll('[data-reveal]').forEach((el) => el.siteReveal?.restart(true));
  };

  const activate = (index) => {
    if (index === current) return;
    current = index;
    items.forEach((item, i) => {
      item.classList.toggle('is-active', i === index);
      item.toggleAttribute('inert', i !== index);
    });
    playReveals();
  };

  const update = () => {
    frame = 0;
    const rect = section.getBoundingClientRect();
    const run = rect.height - (sticky ? sticky.offsetHeight : innerHeight);
    const progress = run > 0 ? Math.min(Math.max((-rect.top - shift) / run, 0), MAX_PROGRESS) : 0;

    if (!seen && rect.top < innerHeight * ENTRY_POINT) seen = true;
    if (seen) activate(Math.floor(progress * count));
  };

  const request = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };

  addEventListener('scroll', request, { passive: true });
  addEventListener('resize', () => {
    shift = syncPinOffset(section, sticky);
    request();
  });
  addEventListener('site:reveal', playReveals);
  update();
  items[0].parentElement.classList.add('is-ready');
};

export default function initFinishes() {
  document.querySelectorAll('[data-finishes]').forEach(setupSwitcher);
}
