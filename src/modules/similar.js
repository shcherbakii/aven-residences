const DEFAULT_LIMIT = 3;

const normalizePath = (path) => path.replace(/\/$/, '');

export default function initSimilar() {
  const section = document.querySelector('[data-similar]');
  const list = section?.querySelector('[data-similar-list]');
  const title = document.querySelector('.residence_title');
  if (!list || !title) return;

  const limit = parseInt(section.dataset.similar, 10) || DEFAULT_LIMIT;
  const type = title.textContent.trim();
  const currentPath = normalizePath(location.pathname);
  let kept = 0;

  [...list.children].forEach((item) => {
    const link = item.querySelector('a[href]');
    const label = item.querySelector('.catalog_card-type');
    const sameType = label?.textContent.trim() === type;
    const isCurrent = link && normalizePath(new URL(link.href, location.href).pathname) === currentPath;

    if (sameType && !isCurrent && kept < limit) kept += 1;
    else item.remove();
  });

  if (kept) section.classList.add('is-ready');
  else section.remove();
}
