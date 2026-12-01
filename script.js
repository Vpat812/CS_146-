// Ved and Emiliano's Task
'use strict';
// Letters, numbers, spaces and basic punctuation only -> Security Scan Change
const SAFE_TEXT = /^[\p{L}\p{N} .,&:()#\/'+-]+$/u;

// Remove extra spaces and odd look-alike characters -> Security Scan Change
function clean(value) {
  return value.normalize('NFKC').replace(/\s+/g, ' ').trim();
}

// Make an element with plain text (never HTML).
function el(tag, text = '', className = '') {
  const node = document.createElement(tag);
  node.textContent = text;
  node.className = className;
  return node;
}

// Show a message in the status paragraph with this id.
function say(id, message) {
  document.getElementById(id).textContent = message;
}

// ===== HOME PAGE: Ved's Task =====

function initHome() {
  const form = document.getElementById('route-form');
  const list = document.getElementById('route-list');
  const course = document.getElementById('course-code');
  const start = document.getElementById('start-building');
  const end = document.getElementById('end-building');

  const buildings = [
    'Babbio Center', 'Burchard Hall', 'Howe Center',
    'Edwin A. Stevens Hall', 'Kidde Hall'
  ];

  // EVENT: clicking a building card fills in the destination drop-down.
  document.querySelectorAll('.card-link').forEach(link => {
    link.addEventListener('click', event => {
      event.preventDefault();
      end.value = link.dataset.building;
      say('route-feedback', `Selected ${end.value} as your destination.`);
      document.getElementById('route-planner').scrollIntoView();
    });
  });

  // EVENT: submitting the form checks the data, then builds a route card.
  form.addEventListener('submit', event => {
    event.preventDefault();

    const name = clean(course.value);
    const errors = [];

    if (name.length < 2 || name.length > 80) {
      errors.push('Enter a course and room between 2 and 80 characters.');
    } else if (!SAFE_TEXT.test(name)) {
      errors.push('Use only letters, numbers, spaces and basic punctuation.');
    }

    if (!buildings.includes(start.value) || !buildings.includes(end.value)) {
      errors.push('Select both buildings.');
    } else if (start.value === end.value) {
      errors.push('Choose two different buildings.');
    }

    if (errors.length > 0) {
      say('route-feedback', errors.join(' '));
      return;
    }

    // DOM: build a new route card and add it to the page.
    const card = el('article', '', 'building-card');
    const content = el('div', '', 'card-content');
    content.append(el('h3', `${name}: ${start.value} \u2192 ${end.value}`));
    content.append(el('p', 'Follow the main campus paths and posted signs.'));

    // Use the checkbox answer to show extra information on the card.

    const place = text => encodeURIComponent(text + ', Stevens Institute of Technology, Hoboken, NJ');
    const link = el('a', 'View Walking Directions', 'directions-link');
    link.href = 'https://www.google.com/maps/dir/?api=1&origin=' + place(start.value) +
      '&destination=' + place(end.value) + '&travelmode=walking';
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    content.append(link);

    const remove = el('button', 'Remove Route', 'btn-secondary');
    remove.type = 'button';
    remove.addEventListener('click', () => {
      card.remove();
      say('route-feedback', 'Route removed.');
    });
    content.append(remove);

    card.append(content);
    list.prepend(card);
    form.reset();
    say('route-feedback', `Added route for ${name}.`);
  });

  form.addEventListener('reset', () => say('route-feedback', 'Form cleared.'));
}

// ===== DEPARTMENTS PAGE: Emiliano's Task =====

function initDepartments() {
  const search = document.getElementById('search');
  const filter = document.getElementById('school-filter');
  const results = document.getElementById('results');
  const form = document.getElementById('program-form');
  const nameInput = document.getElementById('program-name');
  const schoolInput = document.getElementById('school-select');
  const confirmBox = document.getElementById('confirm-program');

  const schools = {
    engineering: 'Engineering & Science',
    computing: 'Computing',
    business: 'Business',
    hass: 'Humanities & Arts',
    professional: 'Professional Education'
  };

  const programs = [
    { name: 'Biomedical Engineering', school: 'engineering' },
    { name: 'Chemical Engineering', school: 'engineering' },
    { name: 'Civil Engineering', school: 'engineering' },
    { name: 'Electrical and Computer Engineering', school: 'engineering' },
    { name: 'Mechanical Engineering', school: 'engineering' },
    { name: 'Physics', school: 'engineering' },
    { name: 'Mathematics', school: 'engineering' },
    { name: 'Computer Science', school: 'computing' },
    { name: 'Artificial Intelligence', school: 'computing' },
    { name: 'Cybersecurity', school: 'computing' },
    { name: 'Finance', school: 'business' },
    { name: 'Business & Technology', school: 'business' },
    { name: 'Quantitative Finance', school: 'business' },
    { name: 'Music and Technology', school: 'hass' },
    { name: 'Philosophy', school: 'hass' },
    { name: 'Computer Science (graduate)', school: 'professional' }
  ];

  // DOM: redraw the program cards using the search box and school filter.
  function render() {
    const term = search.value.trim().toLowerCase();

    const matches = programs.filter(program =>
      (filter.value === 'all' || program.school === filter.value) &&
      (program.name + ' ' + schools[program.school]).toLowerCase().includes(term)
    );

    results.replaceChildren();
    matches.forEach(program => {
      const card = el('article', '', 'card');
      card.append(el('h3', program.name));
      card.append(el('p', schools[program.school]));
      if (program.suggested) {
        card.append(el('p', 'Student suggestion \u2014 not verified'));
      }
      results.append(card);
    });

    document.getElementById('result-count').textContent =
      `${matches.length} result${matches.length === 1 ? '' : 's'}`;
    document.getElementById('empty').hidden = matches.length > 0;
  }

  // EVENTS: typing in the search box or changing the filter redraws the list.
  search.addEventListener('input', render);
  filter.addEventListener('change', render);

  document.getElementById('clear').addEventListener('click', () => {
    search.value = '';
    filter.value = 'all';
    render();
  });

  // EVENT: submitting the suggestion form validates it, then adds the program.
  form.addEventListener('submit', event => {
    event.preventDefault();

    const name = clean(nameInput.value);
    const school = schoolInput.value;

    if (name.length < 2 || name.length > 100) {
      return say('form-feedback', 'Enter a program name between 2 and 100 characters.');
    }
    if (!SAFE_TEXT.test(name)) {
      return say('form-feedback', 'Use only letters, numbers, spaces and basic punctuation.');
    }
    if (!Object.hasOwn(schools, school)) {
      return say('form-feedback', 'Please choose a valid school.');
    }
    if (!confirmBox.checked) {
      return say('form-feedback', 'Please confirm that this is a student suggestion.');
    }
    if (programs.filter(program => program.suggested).length >= MAX_SUGGESTIONS) {
      return say('form-feedback', 'Suggestion limit reached. Reload the page to start over.');
    }
    if (programs.some(program => program.school === school &&
        program.name.toLowerCase() === name.toLowerCase())) {
      return say('form-feedback', 'This program already exists in the selected school.');
    }

    programs.push({ name, school, suggested: true });
    form.reset();
    search.value = '';
    filter.value = school;
    render();
    say('form-feedback', `${name} added as a student suggestion.`);
  });

  form.addEventListener('reset', () => say('form-feedback', 'Form cleared.'));

  render();
}

// ===== Start the right code for each page =====

if (document.body.dataset.page === 'home') {
  initHome();
}

if (document.body.dataset.page === 'departments') {
  initDepartments();
}
