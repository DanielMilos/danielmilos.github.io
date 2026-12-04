const form = document.getElementById('contact-form');

if (form) {
  const el = id => document.getElementById(id);
  const submitBtn = el('submit-btn');
  const clearBtn = el('clear-btn');
  const result = el('result');
  const average = el('average');

  const fields = [
    { id: 'firstName', label: 'First name' },
    { id: 'lastName', label: 'Last name' },
    { id: 'email', label: 'Email' },
    { id: 'phone', label: 'Phone number' },
    { id: 'address', label: 'Address' },
    { id: 'rating1', label: 'Rating 1' },
    { id: 'rating2', label: 'Rating 2' },
    { id: 'rating3', label: 'Rating 3' }
  ];

  function getError(id, value) {
    if (value === '') return 'This field is required';

    if (id === 'firstName' || id === 'lastName') {
      if (!/^\p{L}+$/u.test(value)) return 'Letters only';
    }

    if (id === 'email') {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Enter a valid email address';
    }

    if (id === 'phone') {
      if (!/^\+370 6\d\d \d{5}$/.test(value)) return 'Format: +370 6xx xxxxx';
    }

    if (id.startsWith('rating')) {
      if (!/^\d+$/.test(value) || Number(value) < 1 || Number(value) > 10) {
        return 'Enter a number from 1 to 10';
      }
    }

    return '';
  }

  function formatPhone(value) {
    let digits = value.replace(/\D/g, '');
    if (digits.startsWith('370')) digits = digits.slice(3);
    digits = digits.slice(0, 8);
    if (digits === '') return '';

    let formatted = '+370 ' + digits.slice(0, 3);
    if (digits.length > 3) formatted += ' ' + digits.slice(3);
    return formatted;
  }

  function showError(input) {
    const message = getError(input.id, input.value.trim());
    input.classList.toggle('invalid', message !== '');
    input.nextElementSibling.textContent = message;
  }

  function updateButton() {
    const allValid = fields.every(f => getError(f.id, el(f.id).value.trim()) === '');
    submitBtn.disabled = !allValid;
  }

  fields.forEach(f => {
    const input = el(f.id);
    input.addEventListener('input', () => {
      if (f.id === 'phone') input.value = formatPhone(input.value);
      showError(input);
      updateButton();
    });
  });

  form.addEventListener('submit', event => {
    event.preventDefault();

    const data = {};
    fields.forEach(f => {
      data[f.id] = el(f.id).value.trim();
    });

    console.log(data);

    result.textContent = '';
    fields.forEach(f => {
      const p = document.createElement('p');
      p.textContent = f.label + ': ' + data[f.id];
      result.appendChild(p);
    });

    const sum = Number(data.rating1) + Number(data.rating2) + Number(data.rating3);
    average.textContent = data.firstName + ' ' + data.lastName + ': ' + (sum / 3).toFixed(2);
  });

  clearBtn.addEventListener('click', () => {
    form.reset();
    fields.forEach(f => {
      const input = el(f.id);
      input.classList.remove('invalid');
      input.nextElementSibling.textContent = '';
    });
    result.textContent = '';
    average.textContent = '';
    submitBtn.disabled = true;
  });

  updateButton();
}
