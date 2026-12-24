const BOOK_PATH = '/book-a-viewing';

export default function initBookPrefill() {
  const links = [...document.querySelectorAll('a[href]')].filter(
    (link) => new URL(link.href, location.href).pathname === BOOK_PATH,
  );
  if (!links.length) return;

  const sync = () => {
    const checked = document.querySelector('input[name="type"][fs-list-field]:checked');
    const type = checked?.getAttribute('fs-list-value') || '';

    links.forEach((link) => {
      const url = new URL(link.href, location.href);
      if (type) url.searchParams.set('type', type);
      else url.searchParams.delete('type');
      link.href = url.pathname + url.search + url.hash;
    });
  };

  document.addEventListener('change', (event) => {
    if (event.target.name === 'type') sync();
  });
  sync();
}
