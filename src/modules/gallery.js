import { prefersReducedMotion } from '../core/env.js';
import createLightbox from '../core/lightbox.js';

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
  if (!dialog) return;

  const lightbox = createLightbox(dialog, { onClose: show });
  const slides = images.map((source) => ({ src: source.src, srcset: source.srcset, alt: mainImage.alt }));
  stage.addEventListener('click', () => lightbox.open(slides, current));
}
