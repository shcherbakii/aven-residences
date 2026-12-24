const KEY_STEPS = { ArrowRight: 1, ArrowLeft: -1 };

const fixListRoles = (tabs, panels) => {
  let list = tabs[0].parentElement;

  if (list.getAttribute('role') === 'listitem') {
    tabs.forEach((tab) => tab.parentElement.setAttribute('role', 'none'));
    list = list.parentElement;
  }
  list.setAttribute('role', 'tablist');

  const panelList = panels[0]?.parentElement;
  if (panelList?.getAttribute('role') === 'list') panelList.setAttribute('role', 'none');
};

const setupTabs = (root, rootIndex) => {
  const tabs = [...root.querySelectorAll('[data-tab]')];
  const panels = [...root.querySelectorAll('[data-tab-panel]')];
  if (!tabs.length) return;

  fixListRoles(tabs, panels);

  const select = (index, focus = false) => {
    tabs.forEach((tab, i) => {
      const active = i === index;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', active);
      tab.tabIndex = active ? 0 : -1;

      if (panels[i]) {
        panels[i].classList.toggle('is-active', active);
        panels[i].inert = !active;
      }
    });

    if (focus) tabs[index].focus();
  };

  tabs.forEach((tab, index) => {
    const id = `tabs${rootIndex}-${index}`;
    const panel = panels[index];

    tab.id = `${id}-tab`;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('type', 'button');

    if (panel) {
      panel.id = `${id}-panel`;
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', tab.id);
      tab.setAttribute('aria-controls', panel.id);
    }

    tab.addEventListener('click', () => select(index));
    tab.addEventListener('keydown', (event) => {
      let next = null;
      if (event.key in KEY_STEPS) next = index + KEY_STEPS[event.key];
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      if (next === null) return;

      event.preventDefault();
      select((next + tabs.length) % tabs.length, true);
    });
  });

  select(0);
  root.classList.add('is-ready');
};

export default function initTabs() {
  document.querySelectorAll('[data-tabs]').forEach(setupTabs);
}
