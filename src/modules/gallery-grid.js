import createLightbox from '../core/lightbox.js';

const OPEN_SELECTOR = '[data-gallery-open]';

const toSlide = (button) => {
  const image = button.querySelector('img');
  return { src: image.src, srcset: image.srcset, alt: image.alt };
};

export default function initGalleryGrid() {
  const dialog = document.querySelector('[data-gallery-lightbox]');
  if (!dialog || !document.querySelector(OPEN_SELECTOR)) return;

  const lightbox = createLightbox(dialog);

  document.addEventListener('click', (event) => {
    const button = event.target.closest(OPEN_SELECTOR);
    if (!button) return;

    const buttons = [...document.querySelectorAll(OPEN_SELECTOR)].filter((item) => item.offsetParent);
    lightbox.open(buttons.map(toSlide), buttons.indexOf(button));
  });
}
