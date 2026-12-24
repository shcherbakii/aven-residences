const PHONE_UTILS = 'https://cdn.jsdelivr.net/npm/intl-tel-input@29.5.13/dist/js/utils.js';

const arrowIcon = (path) =>
  `<svg viewBox="0 0 12 12" width="12" height="12" fill="none" aria-hidden="true"><path d="${path}" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const setupPhone = (input, intlTelInput) => {
  input.removeAttribute('placeholder');

  const phone = intlTelInput(input, {
    initialCountry: 'th',
    countryOrder: ['th'],
    customPlaceholder: (placeholder) => placeholder.replace(/\d/g, '0'),
    loadUtils: () => import(PHONE_UTILS),
  });

  input.addEventListener('input', () => input.setCustomValidity(''));

  input.form.addEventListener(
    'submit',
    (event) => {
      if (!input.value.trim()) return;

      if (phone.isValidNumber() === false) {
        event.preventDefault();
        event.stopImmediatePropagation();
        input.setCustomValidity('Please enter a valid phone number');
        input.reportValidity();
        return;
      }

      input.value = phone.getNumber();
    },
    true,
  );
};

const setupDatePicker = (input, flatpickr) => {
  flatpickr(input, {
    altInput: true,
    altInputClass: input.className,
    altFormat: 'j F Y',
    dateFormat: 'Y-m-d',
    minDate: 'today',
    locale: { firstDayOfWeek: 1 },
    monthSelectorType: 'static',
    prevArrow: arrowIcon('M7.5 2.5 4 6l3.5 3.5'),
    nextArrow: arrowIcon('M4.5 2.5 8 6 4.5 9.5'),
  });
};

export default function initForms() {
  const { intlTelInput, flatpickr } = window;

  if (intlTelInput) {
    document.querySelectorAll('form input[type=tel]').forEach((input) => setupPhone(input, intlTelInput));
  }

  if (flatpickr) {
    document.querySelectorAll('[data-datepicker]').forEach((input) => setupDatePicker(input, flatpickr));
  }
}
