export default function initPlacesCategory() {
  const dropdown = document.querySelector('[data-places-dropdown]');
  if (!dropdown) return;

  const form = dropdown.closest('form');
  const label = dropdown.querySelector('[data-places-label]');
  const options = dropdown.querySelectorAll('label[for]');

  form.addEventListener('change', (event) => {
    const radio = event.target;
    if (radio.name !== 'category') return;

    options.forEach((option) => {
      const active = option.htmlFor === radio.id;
      option.classList.toggle('is-active', active);
      if (active) label.textContent = option.textContent.trim();
    });
    dropdown.open = false;
  });

  document.addEventListener('click', (event) => {
    if (dropdown.open && !dropdown.contains(event.target)) dropdown.open = false;
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && dropdown.open) {
      dropdown.open = false;
      dropdown.querySelector('summary').focus();
    }
  });
}
