const PAGER_SELECTOR =
  '[fs-list-element="pagination-next"], [fs-list-element="pagination-previous"], [fs-list-element="page-button"]';
const RENDER_TIMEOUT = 2000;
const SCROLL_OFFSET = 20;

export default function initCatalogMotion() {
  const form = document.querySelector('[data-catalog-filters]');
  const listElement = document.querySelector('[fs-list-element="list"]');
  const results = listElement?.closest('.w-dyn-list');
  if (!form || !results) return;

  let ready = false;
  let fallbackTimer;

  const fadeIn = () => {
    clearTimeout(fallbackTimer);
    if (!results.classList.contains('is-fading')) return;

    [...listElement.children].forEach((item, index) => item.style.setProperty('--catalog-index', index));
    results.classList.remove('is-fading');
    results.classList.add('is-entering');
  };

  const run = (apply) => {
    if (!ready) {
      apply();
      return;
    }

    results.classList.remove('is-entering');
    results.classList.add('is-fading');
    clearTimeout(fallbackTimer);
    fallbackTimer = setTimeout(fadeIn, RENDER_TIMEOUT);

    const duration = parseFloat(getComputedStyle(results).transitionDuration) * 1000 || 0;
    setTimeout(apply, duration);
  };

  window.catalogMotion = { run };

  results.addEventListener('animationend', (event) => {
    if (event.target === listElement.lastElementChild) results.classList.remove('is-entering');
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

  const scrollToResults = () => {
    const header = document.querySelector('.navbar_component');
    const top = results.getBoundingClientRect().top - header.offsetHeight - SCROLL_OFFSET;
    if (top >= 0) return;

    if (window.lenis) window.lenis.scrollTo(scrollY + top, { duration: 1 });
    else scrollTo({ top: scrollY + top, behavior: 'smooth' });
  };

  document.addEventListener(
    'click',
    (event) => {
      const control = event.target.closest(PAGER_SELECTOR);
      if (!ready || !event.isTrusted || !control || !results.contains(control)) return;

      event.preventDefault();
      event.stopImmediatePropagation();
      if (control.matches('.is-list-pagination-disabled, [aria-current="page"]')) return;

      scrollToResults();
      run(() => control.click());
    },
    true,
  );

  window.FinsweetAttributes ||= [];
  window.FinsweetAttributes.push([
    'list',
    (lists) => {
      lists.forEach((list) => {
        if (list.listElement !== listElement) return;
        ready = true;
        list.addHook('afterRender', (items) => {
          fadeIn();
          requestAnimationFrame(() => window.ScrollTrigger?.refresh());
          return items;
        });
      });
    },
  ]);
}
