export const prefersReducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export const onReady = (callback) => {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', callback);
  } else {
    callback();
  }
};

export const storage = {
  get(key) {
    try {
      return sessionStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key, value) {
    try {
      sessionStorage.setItem(key, value);
    } catch {}
  },
  remove(key) {
    try {
      sessionStorage.removeItem(key);
    } catch {}
  },
  available() {
    try {
      sessionStorage.getItem('');
      return true;
    } catch {
      return false;
    }
  },
};

export const getStickyChild = (section) =>
  [...section.children].find((child) => getComputedStyle(child).position === 'sticky');

export const syncPinOffset = (section, sticky) => {
  const holder = section.querySelector('[data-finishes-item]')?.parentElement;
  if (!sticky || !holder) return 0;
  sticky.style.setProperty('--pin-offset', `${parseFloat(getComputedStyle(sticky).paddingTop) - holder.offsetTop}px`);
  return -parseFloat(getComputedStyle(sticky).top) || 0;
};
