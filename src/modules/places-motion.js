const RENDER_TIMEOUT = 2000;

export default function initPlacesMotion() {
  const form = document.querySelector('form[fs-list-element="filters"]');
  const list = document.querySelector('.places_list[fs-list-element="list"]');
  const wrap = list?.closest('.places_list-wrap');
  const scroller = list?.closest('[data-places-scroll]');
  if (!form || !wrap) return;

  let ready = false;
  let fallbackTimer;

  const fadeIn = () => {
    clearTimeout(fallbackTimer);
    if (!wrap.classList.contains('is-fading')) return;

    [...list.children].forEach((item, index) => item.style.setProperty('--catalog-index', index));
    scroller.scrollTop = 0;
    wrap.classList.remove('is-fading');
    wrap.classList.add('is-entering');
  };

  const run = (apply) => {
    wrap.classList.remove('is-entering');
    wrap.classList.add('is-fading');
    clearTimeout(fallbackTimer);
    fallbackTimer = setTimeout(fadeIn, RENDER_TIMEOUT);
    setTimeout(apply, parseFloat(getComputedStyle(wrap).transitionDuration) * 1000 || 0);
  };

  wrap.addEventListener('animationend', (event) => {
    if (event.target === list.lastElementChild) wrap.classList.remove('is-entering');
  });

  const holdTabEvent = (event) => {
    const input = event.target;
    if (!ready || !event.isTrusted || !input.matches('input[type="radio"][fs-list-field]')) return;

    event.stopImmediatePropagation();
    if (event.type !== 'input') return;

    form.querySelectorAll(`input[name="${input.name}"]`).forEach((radio) => {
      radio.closest('label')?.classList.toggle('is-active', radio === input);
    });
    run(() => ['input', 'change'].forEach((type) => input.dispatchEvent(new Event(type, { bubbles: true }))));
  };

  form.addEventListener('input', holdTabEvent, true);
  form.addEventListener('change', holdTabEvent, true);

  window.FinsweetAttributes ||= [];
  window.FinsweetAttributes.push([
    'list',
    (lists) => {
      lists.forEach((instance) => {
        if (instance.listElement !== list) return;
        ready = true;
        instance.addHook('afterRender', (items) => {
          fadeIn();
          return items;
        });
      });
    },
  ]);
}
