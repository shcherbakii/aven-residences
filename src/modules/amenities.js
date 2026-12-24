const EASE = 'power3.inOut';
const DURATION = 1.4;
const TITLE_HIDDEN = { yPercent: 135 };

export default function initAmenities() {
  const section = document.querySelector('[data-amenities]');
  const { gsap, ScrollTrigger, SplitText } = window;
  if (!section) return;

  const slides = [...section.querySelectorAll('.amenities_slide')];
  const count = slides.length;
  const ctas = slides.map((slide) => slide.querySelector('[data-reveal]'));
  const images = slides.map((slide) => slide.querySelector('img'));
  const lenis = window.lenis;

  let titleChars = [];
  let current = 0;
  let busy = false;
  let grown = false;
  let observer;

  const showTitle = (index) => {
    titleChars[index].forEach((chars, line) =>
      gsap.fromTo(chars, TITLE_HIDDEN, {
        yPercent: 0,
        duration: 1.3,
        ease: 'expo',
        stagger: 0.025,
        delay: line * 0.15,
        overwrite: true,
      }),
    );
    gsap.delayedCall(0.15, () => ctas[index]?.siteReveal?.restart(true));
  };

  const resetSlide = (index) => {
    gsap.set(titleChars[index].flat(), { ...TITLE_HIDDEN, overwrite: true });
    ctas[index]?.siteReveal?.pause(0);
  };

  const jumpTo = (index) => {
    slides.forEach((slide, i) => {
      gsap.set(slide, { autoAlpha: i === index ? 1 : 0 });
      resetSlide(i);
    });
    current = index;
  };

  const goTo = (index) => {
    busy = true;
    const direction = index > current ? 1 : -1;
    const previousIndex = current;
    const previous = slides[previousIndex];
    const next = slides[index];
    const nextImage = images[index];
    current = index;

    gsap
      .timeline({
        defaults: { duration: DURATION, ease: EASE },
        onComplete: () => {
          gsap.set(previous, { autoAlpha: 0 });
          gsap.set([previous, next, nextImage], { clearProps: 'transform,zIndex,opacity' });
          resetSlide(previousIndex);
          busy = false;
        },
      })
      .set(next, { autoAlpha: 1, zIndex: 2 })
      .set(previous, { zIndex: 1 })
      .fromTo(next, { yPercent: 100 * direction }, { yPercent: 0 }, 0)
      .fromTo(nextImage, { yPercent: -57 * direction }, { yPercent: 0 }, 0)
      .fromTo(nextImage, { scale: 1.15 }, { scale: 1, duration: 1.8, ease: 'power2' }, 0)
      .to(previous, { yPercent: -30 * direction, scale: 1.2 }, 0)
      .to(previous, { opacity: 0, duration: DURATION * 0.6, ease: 'power2' }, 0.1)
      .call(showTitle, [index], 1);
  };

  const hold = (trigger) => {
    const y = scrollY;
    const tolerance = innerHeight / 2;
    if (y < trigger.start - tolerance || y > trigger.end + tolerance) return;

    lenis?.scrollTo(gsap.utils.clamp(trigger.start, trigger.end, y), { immediate: true });
    lenis?.stop();
    observer.enable();
  };

  const release = () => {
    observer.disable();
    lenis?.start();
  };

  const step = (direction) => {
    if (busy) return;
    const index = current + direction;
    if (index < 0 || index >= count) release();
    else goTo(index);
  };

  const syncGrown = () => {
    const isGrown = section.classList.contains('is-grown');
    if (isGrown === grown) return;
    grown = isGrown;

    if (isGrown) {
      if (!current) showTitle(0);
    } else if (current) {
      jumpTo(0);
    } else {
      gsap.to(titleChars[0].flat(), { ...TITLE_HIDDEN, overwrite: true, duration: 0.5, ease: 'power2.in' });
    }
  };

  document.fonts.ready.then(() => {
    titleChars = slides.map((slide) =>
      SplitText.create(slide.querySelector('.amenities_title'), { type: 'lines,chars', mask: 'lines' }).lines.map(
        (line) => [...line.children],
      ),
    );
    jumpTo(0);
    section.classList.add('is-ready');

    observer = ScrollTrigger.observe({
      target: window,
      type: 'wheel,touch',
      wheelSpeed: -1,
      tolerance: 10,
      preventDefault: true,
      onUp: () => step(1),
      onDown: () => step(-1),
    });
    observer.disable();

    ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      end: () => `+=${section.offsetHeight - section.children[0].offsetHeight}`,
      onEnter: (trigger) => current < count - 1 && hold(trigger),
      onEnterBack: (trigger) => current && hold(trigger),
    });

    new MutationObserver(syncGrown).observe(section, { attributeFilter: ['class'] });
    syncGrown();
  });
}
