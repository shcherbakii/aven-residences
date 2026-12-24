const imageFrame = (y, scale) => ({ transform: `translateY(${y}%) scale(${scale})` });

const animateWithViewTimeline = (section, image) => {
  let animation;
  let width;

  const build = () => {
    animation?.cancel();
    width = innerWidth;
    const length = section.offsetHeight / innerHeight + 1;

    animation = image.animate(
      [
        { ...imageFrame(-12, 1.4), offset: 0 },
        { ...imageFrame(0, 1.1), offset: 1 / length },
        { ...imageFrame(0, 1.1), offset: 1 - 1 / length },
        { ...imageFrame(8, 1.2), offset: 1 },
      ],
      {
        timeline: new window.ViewTimeline({ subject: section }),
        fill: 'both',
        duration: 'auto',
        easing: 'linear',
      },
    );
  };

  build();
  addEventListener('resize', () => {
    const touch = matchMedia('(pointer:coarse)').matches;
    if (innerWidth !== width || !touch) build();
  });
};

const animateWithScrub = (section, image, gsap) => {
  gsap.set(image, { scale: 1.4, yPercent: -12, force3D: true });
  gsap
    .timeline({ scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: true } })
    .to(image, { yPercent: 0, scale: 1.1, ease: 'none', duration: 1 })
    .to(image, { yPercent: 0, duration: section.offsetHeight / innerHeight - 1 })
    .to(image, { yPercent: 8, scale: 1.2, ease: 'none', duration: 1 });
};

export default function initCta() {
  const { gsap, ScrollTrigger } = window;
  if (!gsap || !ScrollTrigger) return;

  gsap.registerPlugin(ScrollTrigger);

  document.querySelectorAll('[data-cta]').forEach((section) => {
    const image = section.querySelector('.cta_image');
    const reveals = [...section.querySelectorAll('.cta_content [data-reveal]')];
    const playReveals = () => reveals.forEach((el) => el.siteReveal?.play());

    if (window.ViewTimeline) {
      animateWithViewTimeline(section, image);
    } else {
      animateWithScrub(section, image, gsap);
    }

    ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      once: true,
      onEnter: () => {
        if (reveals[0]?.siteReveal) playReveals();
        else addEventListener('site:reveal', playReveals, { once: true });
      },
    });
  });
}
