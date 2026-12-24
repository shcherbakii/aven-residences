const CLOSING_DURATION = 1000;
const DESKTOP_QUERY = '(max-width: 991px)';

const splitIntoLetters = (panel) => {
  panel.querySelectorAll('.navbar_link.is-menu').forEach((link, linkIndex) => {
    const text = link.textContent.trim();
    link.setAttribute('aria-label', text);
    link.style.setProperty('--l', linkIndex);
    link.textContent = '';

    [...text].forEach((char, charIndex) => {
      const letter = document.createElement('span');
      letter.className = 'navbar_char';
      letter.setAttribute('aria-hidden', 'true');
      letter.style.setProperty('--c', charIndex);
      letter.textContent = char === ' ' ? '\u00a0' : char;
      link.appendChild(letter);
    });
  });

  panel.offsetWidth;
};

export default function initNavMenu() {
  const header = document.querySelector('.navbar_component');
  const toggle = header?.querySelector('[data-nav-toggle]');
  const panel = header?.querySelector('[data-nav-panel]');
  if (!toggle || !panel) return;

  let isSplit = false;
  let closingTimer;

  const isOpen = () => header.classList.contains('is-menu-open');

  const setOpen = (open) => {
    if (open && !isSplit) {
      splitIntoLetters(panel);
      isSplit = true;
    }

    clearTimeout(closingTimer);
    header.classList.toggle('is-menu-closing', !open && isOpen());
    if (!open) {
      closingTimer = setTimeout(() => header.classList.remove('is-menu-closing'), CLOSING_DURATION);
    }

    header.classList.toggle('is-menu-open', open);
    document.documentElement.classList.toggle('is-menu-open', open);
    toggle.setAttribute('aria-expanded', open);
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Menu');

    const { lenis } = window;
    if (lenis) open ? lenis.stop() : lenis.start();
    if (open) panel.scrollTop = 0;
  };

  toggle.addEventListener('click', () => setOpen(!isOpen()));

  panel.addEventListener('click', (event) => {
    if (event.target.closest('a')) setOpen(false);
  });

  addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isOpen()) {
      setOpen(false);
      toggle.focus();
    }
  });

  matchMedia(DESKTOP_QUERY).addEventListener('change', (event) => {
    if (!event.matches) setOpen(false);
  });
}
