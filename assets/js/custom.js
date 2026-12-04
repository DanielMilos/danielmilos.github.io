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

const skillBoard = document.getElementById('skill-board');

if (skillBoard) {
  const statuses = ['Planned', 'In Progress', 'Completed'];

  const levels = [
    { level: 1, min: 0, rank: 'Beginner' },
    { level: 2, min: 50, rank: 'Trainee' },
    { level: 3, min: 150, rank: 'Specialist' },
    { level: 4, min: 300, rank: 'Professional' }
  ];

  let skills = [
    { name: 'React', status: 'Planned', xp: 70 },
    { name: 'Docker', status: 'Planned', xp: 80 },
    { name: 'JavaScript', status: 'In Progress', xp: 50 },
    { name: 'SQL Databases', status: 'In Progress', xp: 45 },
    { name: 'HTML & CSS', status: 'Completed', xp: 40 },
    { name: 'Git & GitHub', status: 'Completed', xp: 30 },
    { name: 'Python', status: 'Completed', xp: 60 }
  ];

  const saved = localStorage.getItem('skills');
  if (saved) skills = JSON.parse(saved);

  function renderCards() {
    skillBoard.querySelectorAll('.sp-card').forEach(card => card.remove());

    skills.forEach(skill => {
      const card = document.createElement('div');
      card.className = 'sp-card';

      const title = document.createElement('h4');
      title.textContent = skill.name;

      const xp = document.createElement('p');
      xp.textContent = skill.xp + ' XP';

      const select = document.createElement('select');
      statuses.forEach(status => {
        const option = document.createElement('option');
        option.value = status;
        option.textContent = status;
        select.appendChild(option);
      });
      select.value = skill.status;

      select.addEventListener('change', () => {
        skill.status = select.value;
        localStorage.setItem('skills', JSON.stringify(skills));
        updateAll();
      });

      card.append(title, xp, select);
      skillBoard.querySelector('[data-status="' + skill.status + '"]').appendChild(card);
    });
  }

  function updateProgress() {
    const totalXp = skills
      .filter(skill => skill.status === 'Completed')
      .reduce((sum, skill) => sum + skill.xp, 0);

    let index = 0;
    levels.forEach((item, i) => {
      if (totalXp >= item.min) index = i;
    });
    const current = levels[index];
    const next = levels[index + 1];

    let percent = 100;
    let label = 'Maximum level reached';
    let text = '100%';

    if (next) {
      percent = Math.round((totalXp - current.min) / (next.min - current.min) * 100);
      label = 'Progress to Level ' + next.level;
      text = percent + '% (next level at ' + next.min + ' XP)';
    }

    document.getElementById('total-xp').textContent = totalXp + ' XP';
    document.getElementById('level').textContent = 'Level ' + current.level;
    document.getElementById('rank').textContent = current.rank;
    document.getElementById('bar-label').textContent = label;
    document.getElementById('bar-text').textContent = text;
    document.getElementById('bar-fill').style.width = percent + '%';
  }

  function updateStats() {
    const total = skills.length;
    const completed = skills.filter(skill => skill.status === 'Completed').length;

    document.getElementById('total-skills').textContent = total;
    document.getElementById('completed-skills').textContent = completed;
    document.getElementById('completion-rate').textContent = Math.round(completed / total * 100) + '%';
  }

  function updateAll() {
    renderCards();
    updateProgress();
    updateStats();
  }

  updateAll();
}