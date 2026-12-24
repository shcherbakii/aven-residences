import { prefersReducedMotion } from '../core/env.js';

const LEAVE_DELAY = 120;
const PHONE_MAX = 767;

const markerPosition = (marker, property) => parseFloat(marker.style.getPropertyValue(property)) / 100 - 0.5;

export default function initLocation() {
  const root = document.querySelector('[data-location]');
  if (!root) return;

  const scene = root.querySelector('.location_scene');
  const fog = root.querySelector('.location_fog');
  const cards = root.querySelector('.location_cards');
  const triggers = [...root.querySelectorAll('[aria-controls^=location]')];
  const places = root.querySelectorAll('[data-location-place]');
  const targets = new Map(triggers.map((trigger) => [trigger, trigger.getAttribute('aria-controls')]));

  let current = null;
  let leaveTimer;
  let pointerType = null;
  let pointer = { x: 0, y: 0 };
  let shift = { x: 0, y: 0 };
  let fogOffset = 0;
  let zoomTarget = 0;
  let zoom = 0;
  let focus = { x: 0, y: 0 };
  let frameRequest = 0;
  let requestDraw = () => {};

  const select = (id) => {
    clearTimeout(leaveTimer);
    if (current === id) return;
    current = id;
    zoomTarget = 0;

    triggers.forEach((trigger) => {
      const active = targets.get(trigger) === id;
      const isButton = trigger.tagName === 'BUTTON';
      trigger.classList.toggle('is-active', active);
      if (!isButton) return;

      trigger.setAttribute('aria-expanded', active);
      if (active) {
        zoomTarget = 1;
        focus = { x: markerPosition(trigger, '--x'), y: markerPosition(trigger, '--y') };
      }
    });

    places.forEach((place) => place.classList.toggle('is-active', place.id === id));
    requestDraw();
  };

  const scheduleLeave = () => {
    leaveTimer = setTimeout(() => select(null), LEAVE_DELAY);
  };

  const isMouse = (event) => event.pointerType === 'mouse';

  triggers.forEach((trigger) => {
    const id = targets.get(trigger);

    trigger.addEventListener('pointerenter', (event) => isMouse(event) && select(id));
    trigger.addEventListener('pointerleave', (event) => isMouse(event) && scheduleLeave());
    trigger.addEventListener('pointerdown', (event) => (pointerType = event.pointerType));
    trigger.addEventListener('click', (event) => {
      event.stopPropagation();
      if (pointerType && pointerType !== 'mouse') select(current === id ? null : id);
      pointerType = null;
    });
    trigger.addEventListener('focus', () => pointerType || select(id));
    trigger.addEventListener('blur', () => pointerType || scheduleLeave());
  });

  addEventListener('click', () => current && select(null));
  addEventListener('keydown', (event) => event.key === 'Escape' && select(null));

  if (!scene || prefersReducedMotion()) return;

  const draw = () => {
    frameRequest = 0;
    shift.x += (pointer.x - shift.x) * 0.08;
    shift.y += (pointer.y - shift.y) * 0.08;
    zoom += (zoomTarget - zoom) * 0.07;

    const push = zoom * 0.06;
    const transform = `translate3d(${shift.x * -28 - focus.x * root.offsetWidth * push}px,${shift.y * -18 - focus.y * root.offsetHeight * push}px,0) scale(${1.04 + push})`;
    scene.style.transform = transform;
    cards.style.transform = innerWidth > PHONE_MAX ? transform : '';
    fog.style.transform = `translate3d(${shift.x * 20}px,${shift.y * 14 + fogOffset}px,0)`;

    const remaining = (pointer.x - shift.x) ** 2 + (pointer.y - shift.y) ** 2 + (zoomTarget - zoom) ** 2;
    if (remaining > 1e-6) frameRequest = requestAnimationFrame(draw);
  };

  requestDraw = () => {
    if (!frameRequest) frameRequest = requestAnimationFrame(draw);
  };

  if (matchMedia('(pointer:fine)').matches) {
    root.addEventListener('pointermove', (event) => {
      const rect = root.getBoundingClientRect();
      pointer = {
        x: (event.clientX - rect.left) / rect.width - 0.5,
        y: (event.clientY - rect.top) / rect.height - 0.5,
      };
      requestDraw();
    });
    root.addEventListener('pointerleave', () => {
      pointer = { x: 0, y: 0 };
      requestDraw();
    });
  }

  const updateFog = () => {
    const rect = root.getBoundingClientRect();
    const progress = Math.min(Math.max((innerHeight - rect.top) / innerHeight / 0.85, 0), 1);
    fogOffset = (1 - progress) ** 2 * rect.height * 0.3;
    if (!frameRequest) draw();
  };

  addEventListener('scroll', updateFog);
  addEventListener('resize', updateFog);
  updateFog();
}
