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
