export default function createLightbox(dialog, { onClose } = {}) {
  const image = dialog.querySelector('[data-gallery-lightbox-image]');
  const counter = dialog.querySelector('[data-gallery-count]');
  let slides = [];
  let index = 0;

  const render = () => {
    const slide = slides[index];
    image.sizes = '100vw';
    image.srcset = slide.srcset;
    image.src = slide.src;
    image.alt = slide.alt;
    if (counter) counter.textContent = `${index + 1} / ${slides.length}`;
  };

  const step = (direction) => {
    index = (index + direction + slides.length) % slides.length;
    render();
  };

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

  dialog.addEventListener('close', () => onClose?.(index));

  return {
    open(nextSlides, startIndex) {
      slides = nextSlides;
      index = startIndex;
      render();
      dialog.showModal();
    },
  };
}
