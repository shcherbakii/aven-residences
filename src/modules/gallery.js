import { prefersReducedMotion } from '../core/env.js';

const SWAP_DELAY = 300;

const setupEdges = (track, wrap) => {
  const update = () => {
    const x = track.scrollLeft;
    wrap.classList.toggle('is-scrolled', x > 1);
    wrap.classList.toggle('is-at-end', x >= track.scrollWidth - track.clientWidth - 1);
  };

  track.addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  update();
  requestAnimationFrame(() => wrap.classList.add('is-ready'));
};

const setupLightbox = (dialog, stage, mainImage, images, getCurrent, show) => {
  const image = dialog.querySelector('[data-gallery-lightbox-image]');
  const counter = dialog.querySelector('[data-gallery-count]');
  const count = images.length;
  let index = 0;

  const render = () => {
    const source = images[index];
    image.sizes = '100vw';
    image.srcset = source.srcset;
    image.src = source.src;
    image.alt = mainImage.alt;
    if (counter) counter.textContent = `${index + 1} / ${count}`;
  };

  const step = (direction) => {
    index = (index + direction + count) % count;
    render();
  };

  stage.addEventListener('click', () => {
    index = getCurrent();
    render();
    dialog.showModal();
  });

  dialog.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (button?.matches('[data-gallery-prev]')) step(-1);
    else if (button?.matches('[data-gallery-next]')) step(1);
    else if (
      button?.matches('[data-gallery-close]') ||
      event.target === dialog ||
      event.target === dialog.firstElementChild
    ) {
      dialog.close();
    }
  });

  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') step(-1);
    if (event.key === 'ArrowRight') step(1);
  });

  dialog.addEventListener('close', () => show(index));
};

export default function initGallery() {
  const gallery = document.querySelector('[data-gallery]');
  const stage = gallery?.querySelector('[data-gallery-stage]');
  const mainImage = stage?.querySelector('img');
  const track = gallery?.querySelector('[data-gallery-track]');
  if (!mainImage || !track) return;

  const thumbs = [...track.querySelectorAll('[data-gallery-thumb]')].filter((thumb) => thumb.querySelector('img[src]'));
  const images = thumbs.map((thumb) => thumb.querySelector('img'));
  const delay = prefersReducedMotion() ? 0 : SWAP_DELAY;
  let current = 0;

  const markCurrent = () => {
    thumbs.forEach((thumb, i) => thumb.setAttribute('aria-current', i === current ? 'true' : 'false'));
  };

  const show = (index) => {
    if (index === current) return;
    current = index;
    markCurrent();
    stage.classList.add('is-swapping');

    setTimeout(() => {
      const source = images[index];
      mainImage.srcset = source.srcset;
      mainImage.src = source.src;
      mainImage
        .decode()
        .catch(() => {})
        .then(() => stage.classList.remove('is-swapping'));
    }, delay);
  };

  thumbs.forEach((thumb, index) => {
    thumb.addEventListener('click', () => {
      show(index);
      thumb.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
    });
  });
  markCurrent();

  setupEdges(track, gallery.querySelector('[data-gallery-thumbs]') ?? track.parentElement);

  const dialog = document.querySelector('[data-gallery-lightbox]');
  if (dialog) setupLightbox(dialog, stage, mainImage, images, () => current, show);
}
