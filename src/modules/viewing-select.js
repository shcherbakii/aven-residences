const HIDDEN_FIELDS = ['Residence-preference', 'Residence-type', 'Unit-ID', 'Unit-number', 'Source-page'];
const NOT_SURE = 'Not sure yet';
const RESIDENCE_PATH = /^\/residences\/([^/]+)/;

const createHiddenFields = (form) =>
  HIDDEN_FIELDS.map((name) => {
    const input = document.createElement('input');
    input.type = 'hidden';
    input.name = name;
    form.append(input);
    return input;
  });

const createSelect = (root) => {
  const form = root.closest('form');
  const trigger = root.querySelector('.form_input');
  const panel = root.querySelector('.form_select-panel');
  const levels = root.querySelectorAll('.form_select-level');
  const title = root.querySelector('[data-title]');
  const anyOption = root.querySelector('[data-choice=any]');
  const notSureOption = root.querySelector('[data-choice=not-sure]');
  const units = [...root.querySelectorAll('[data-unit]')];
  const groups = [...root.querySelectorAll('[data-type-value]')];
  const placeholder = trigger.textContent;
  const fields = createHiddenFields(form);
  let activeGroup = null;

  fields[4].value = location.href;

  const findGroup = (type) => groups.find((group) => group.dataset.type === type);

  const setValue = (values, label, option) => {
    fields.slice(0, 4).forEach((field, i) => (field.value = values[i] || ''));
    trigger.textContent = label || placeholder;
    trigger.toggleAttribute('data-filled', Boolean(label));
    panel.querySelectorAll('[aria-current]').forEach((el) => el.removeAttribute('aria-current'));
    option?.setAttribute('aria-current', true);
  };

  const showLevel = (sub) => {
    root.classList.toggle('is-sub', sub);
    panel.style.height = `${levels[Number(sub)].offsetHeight}px`;
  };

  const setOpen = (open) => {
    if (open) {
      showLevel(false);
      panel.getBoundingClientRect();
    }
    root.classList.toggle('is-open', open);
    trigger.setAttribute('aria-expanded', open);
  };

  const openGroup = (group) => {
    activeGroup = group;
    title.textContent = group.textContent;
    anyOption.textContent = group.dataset.any;
    units.forEach((unit) => (unit.parentNode.hidden = unit.dataset.type !== group.dataset.type));
    showLevel(true);
  };

  const chooseAny = (group) => setValue(['Residence type', group.dataset.typeValue], group.dataset.any, anyOption);

  const chooseUnit = (unit) => {
    const group = findGroup(unit.dataset.type);
    const type = group.dataset.typeValue;
    openGroup(group);
    setValue(
      ['Specific unit', type, unit.dataset.slug, unit.dataset.unit.replace(/\D/g, '')],
      `${unit.dataset.unit} - ${type.toLowerCase()}`,
      unit,
    );
  };

  const pick = (type, slug) => {
    const unit = units.find((item) => item.dataset.slug === slug);
    const wanted = (type || '').toLowerCase();
    const group = groups.find((item) =>
      [item.dataset.type, item.dataset.typeValue].some((value) => value.toLowerCase() === wanted),
    );

    if (unit) chooseUnit(unit);
    else if (group && !group.disabled) {
      openGroup(group);
      chooseAny(group);
    }
  };

  setValue(['Empty']);

  trigger.addEventListener('click', () => setOpen(!root.classList.contains('is-open')));

  panel.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;

    if (button.dataset.back != null) {
      showLevel(false);
      activeGroup.focus();
      return;
    }

    if (button.dataset.typeValue != null) {
      openGroup(button);
      anyOption.focus({ preventScroll: true });
      return;
    }

    if (button === notSureOption) setValue([NOT_SURE], NOT_SURE, notSureOption);
    else if (button === anyOption) chooseAny(activeGroup);
    else chooseUnit(button);

    setOpen(false);
    trigger.focus();
  });

  return { root, form, trigger, panel, levels, setOpen, pick };
};

const setupKeyboard = ({ root, trigger, panel, levels, setOpen }) => {
  root.querySelectorAll('[data-type-value]').forEach((group) => {
    group.disabled = !root.querySelector(`[data-unit][data-type="${group.dataset.type}"]`);
  });

  root.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && root.classList.contains('is-open')) {
      setOpen(false);
      trigger.focus();
    }

    if (!/^Arrow(Up|Down)$/.test(event.key) || !panel.contains(event.target)) return;

    const level = levels[Number(root.classList.contains('is-sub'))];
    const options = [...level.querySelectorAll('button')].filter((button) => !button.disabled && button.offsetParent);
    const index = options.indexOf(event.target);
    const step = event.key === 'ArrowDown' ? 1 : options.length - 1;

    event.preventDefault();
    options[(index + step) % options.length]?.focus();
  });

  document.addEventListener('pointerdown', (event) => {
    if (!root.contains(event.target)) setOpen(false);
  });

  root.addEventListener('focusout', (event) => {
    if (event.relatedTarget && !root.contains(event.relatedTarget)) setOpen(false);
  });
};

const prefill = ({ pick }) => {
  const params = new URLSearchParams(location.search);
  const slugFromPath = location.pathname.match(RESIDENCE_PATH)?.[1];
  pick(params.get('type'), params.get('unit') || slugFromPath);
};

const isStillAvailable = async (slug) => {
  try {
    const response = await fetch(`/residences/${slug}`, { cache: 'no-store' });
    return response.ok && /data-status="Available"/.test(await response.text());
  } catch {
    return true;
  }
};

const setupAvailabilityCheck = ({ root, form, pick }) => {
  const note = root.parentNode.querySelector('[data-unavailable]');
  const unitField = form.querySelector('[name=Unit-ID]');
  let confirmed = '';

  root.addEventListener('click', () => (note.hidden = true));

  form.addEventListener(
    'submit',
    async (event) => {
      const slug = unitField.value;
      if (!slug || slug === confirmed) return;

      event.preventDefault();
      event.stopImmediatePropagation();

      if (await isStillAvailable(slug)) {
        confirmed = slug;
        form.requestSubmit();
        return;
      }

      const unit = root.querySelector(`[data-slug="${slug}"]`);
      pick(unit.dataset.type);
      unit.parentNode.remove();
      note.hidden = false;
    },
    true,
  );
};

export default function initViewingSelect() {
  document.querySelectorAll('[data-residence-select]').forEach((root) => {
    const select = createSelect(root);
    setupKeyboard(select);
    prefill(select);
    setupAvailabilityCheck(select);
  });
}
