// Ved and Emiliano's Task
'use strict';
// Letters, numbers, spaces and basic punctuation only -> Security Scan Change
const SAFE_TEXT = /^[\p{L}\p{N} .,&:()#\/'+-]+$/u;

// Max student suggestions per page load (was used below but never defined).
const MAX_SUGGESTIONS = 5;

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
  const node = document.getElementById(id);
  if (node) node.textContent = message;
}

// Build a form from a list of fields and put it after `anchor`.
// Used because the team's HTML pages don't contain these forms yet.
function buildForm(anchor, formId, title, fields, submitText, feedbackId, listId) {
  const section = el('section');
  section.append(el('h2', title));
  const form = el('form');
  form.id = formId;

  fields.forEach(field => {
    const label = el('label', field.label);
    let input;
    if (field.type === 'select') {
      input = el('select');
      field.options.forEach(([value, text]) => {
        const option = el('option', text);
        option.value = value;
        input.append(option);
      });
    } else {
      input = el('input');
      input.type = field.type;
      if (field.max) input.maxLength = field.max;
    }
    input.id = field.id;
    const row = el('p');
    if (field.type === 'checkbox') {
      input.style.width = 'auto'; // the page CSS makes every input full width
      label.prepend(input, ' ');
      row.append(label);
    } else {
      label.htmlFor = field.id;
      input.style.display = 'block';
      row.append(label, input);
    }
    form.append(row);
  });

  const buttons = el('p');
  const submit = el('button', submitText, 'clear');
  submit.type = 'submit';
  const reset = el('button', 'Clear', 'clear');
  reset.type = 'reset';
  buttons.append(submit, ' ', reset);
  form.append(buttons);

  const feedback = el('p');
  feedback.id = feedbackId;
  feedback.setAttribute('role', 'status');
  form.append(feedback);

  const list = el('div', '', 'grid-container');
  list.id = listId;
  section.append(form, list);
  anchor.after(section);
  return section;
}

// ===== HOME PAGE: Ved's Task =====

function initHome() {
  const buildings = [
    'Babbio Center', 'Burchard Hall', 'Howe Center',
    'Edwin A. Stevens Hall', 'Kidde Hall'
  ];

  // DOM: create the route planner form if the HTML doesn't have one.
  if (!document.getElementById('route-form')) {
    const options = [['', 'Choose a building'], ...buildings.map(b => [b, b])];
    const section = buildForm(document.querySelector('.card-section'), 'route-form',
      'Plan a Route Between Classes', [
        { id: 'course-code', label: 'Course and room', type: 'text', max: 80 },
        { id: 'start-building', label: 'Starting building', type: 'select', options },
        { id: 'end-building', label: 'Destination', type: 'select', options },
        { id: 'step-free', label: 'I need a step-free route', type: 'checkbox' }
      ], 'Add Route', 'route-feedback', 'route-list');
    section.id = 'route-planner';
  }

  const form = document.getElementById('route-form');
  const list = document.getElementById('route-list');
  const course = document.getElementById('course-code');
  const start = document.getElementById('start-building');
  const end = document.getElementById('end-building');
  const stepFree = document.getElementById('step-free');

  // EVENT: clicking a building card fills in the destination drop-down.
  document.querySelectorAll('.card-link').forEach(link => {
    link.addEventListener('click', event => {
      event.preventDefault();
      // Cards have no data-building attribute, so fall back to the card's heading.
      end.value = link.dataset.building || link.querySelector('h3').textContent.trim();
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
    if (stepFree && stepFree.checked) {
      content.append(el('p', 'Step-free route requested: look for ramps and elevators.'));
    }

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
  const schoolOptions = [
    ['', 'Choose a school'], ['engineering', 'Engineering & Science'], ['computing', 'Computing'],
    ['business', 'Business'], ['hass', 'Humanities & Arts'], ['professional', 'Professional Education']
  ];

  // DOM: create the suggestion form if the HTML doesn't have one.
  if (!document.getElementById('program-form')) {
    buildForm(document.getElementById('directory'), 'program-form', 'Suggest a Missing Program', [
      { id: 'program-name', label: 'Program name', type: 'text', max: 100 },
      { id: 'school-select', label: 'School', type: 'select', options: schoolOptions },
      { id: 'confirm-program', label: 'I understand this is an unofficial student suggestion', type: 'checkbox' }
    ], 'Add Suggestion', 'form-feedback', 'suggestion-list');
  }

  // The directory above (search, tabs, results) is Emiliano's code, so
  // suggestions go in their own list instead of redrawing his results.
  const results = document.getElementById('suggestion-list');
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

  // DOM: redraw the student suggestion cards.
  function render() {
    results.replaceChildren();
    programs.filter(program => program.suggested).forEach(program => {
      const card = el('article', '', 'card');
      card.append(el('h3', program.name));
      card.append(el('p', schools[program.school]));
      card.append(el('p', 'Student suggestion \u2014 not verified'));
      results.append(card);
    });
  }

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
    render();
    say('form-feedback', `${name} added as a student suggestion.`);
  });

  form.addEventListener('reset', () => say('form-feedback', 'Form cleared.'));

  render();
}

// ===== Start the right code for each page =====

// The pages don't have data-page on <body>, so also detect them by their content.
if (document.body.dataset.page === 'home' || document.querySelector('.card-section')) {
  initHome();
}

if (document.body.dataset.page === 'departments' || document.getElementById('directory')) {
  initDepartments();
}