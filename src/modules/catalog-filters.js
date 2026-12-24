export default function initCatalogFilters() {
  const form = document.querySelector('[data-catalog-filters]');
  if (!form) return;

  const dropdowns = [...form.querySelectorAll('[data-filter-dropdown]')];
  let byPointer = false;

  const rangeInput = (range, operator) =>
    form.querySelector(`[fs-list-field="${range}"][fs-list-operator="${operator}"]`);

  const setInputValue = (input, value) => {
    if (!input || input.value === value) return;
    input.value = value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
  };

  form.addEventListener('pointerdown', () => (byPointer = true));
  form.addEventListener('keydown', () => (byPointer = false));

  form.addEventListener('change', (event) => {
    const radio = event.target.closest('[data-range]');
    if (!radio) return;

    const { range, rangeMin = '', rangeMax = '' } = radio.dataset;
    const dropdown = radio.closest('[data-filter-dropdown]');
    const label = dropdown?.querySelector('[data-filter-label]');

    if (label) {
      label.textContent = rangeMin || rangeMax ? radio.parentElement.textContent.trim() : label.dataset.filterLabel;
    }
    if (dropdown && byPointer) dropdown.open = false;

    const min = rangeInput(range, 'greater-equal');
    const max = rangeInput(range, 'less-equal');
    if (min?.value === rangeMin && max?.value === rangeMax) return;

    const apply = () => {
      setInputValue(min, rangeMin);
      setInputValue(max, rangeMax);
    };

    if (window.catalogMotion) window.catalogMotion.run(apply);
    else apply();
  });

  dropdowns.forEach((dropdown) => {
    dropdown.addEventListener('toggle', () => {
      if (!dropdown.open) return;
      dropdowns.forEach((other) => {
        if (other !== dropdown) other.open = false;
      });
    });
  });

  document.addEventListener('click', (event) => {
    dropdowns.forEach((dropdown) => {
      if (dropdown.open && !dropdown.contains(event.target)) dropdown.open = false;
    });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    const open = dropdowns.find((dropdown) => dropdown.open);
    if (!open) return;
    open.open = false;
    open.querySelector('summary').focus();
  });
}
